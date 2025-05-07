package com.example.ttcs.service;

import com.example.ttcs.model.DTO.ConfirmTaskDTO;
import com.example.ttcs.model.DTO.NotificationDTO;
import com.example.ttcs.model.Request.TaskCreateRequest;
import com.example.ttcs.model.Request.TaskDisplayRequest;
import com.example.ttcs.model.Response.TaskResponse;
import com.example.ttcs.model.Response.UserResponse;
import com.example.ttcs.model.entity.CalculateScoreEntity;
import com.example.ttcs.model.entity.TaskEntity;
import com.example.ttcs.model.entity.UserEntity;
import com.example.ttcs.model.entity.UserTeamEntity;
import com.example.ttcs.repo.*;
import com.example.ttcs.repo.custom.TaskRepoCustom;
import com.example.ttcs.service.securityService.InfoCurrentUserService;
import com.example.ttcs.util.HandleCompleteTaskTimeLate;
import com.example.ttcs.util.HandleConfirmTaskTimeLate;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.concurrent.locks.ReentrantLock;

@Service
public class TaskService {

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private TeamRepo teamRepo;

    @Autowired
    private TaskRepo taskRepo;

    @Autowired
    private TaskRepoCustom taskRepoCustom;

    @Autowired
    private UserTeamRepo userTeamRepo;

    @Autowired
    private CalculateScoreRepo calculateScoreRepo;

    @Autowired
    private CalculateScoreService calculateScoreService;

    @Autowired
    private HandleConfirmTaskTimeLate handleConfirmTaskTimeLate;

    @Autowired
    private HandleCompleteTaskTimeLate handleCompleteTaskTimeLate;

    @Autowired
    private InfoCurrentUserService infoCurrentUserService;

    @Autowired
    private ModelMapper modelMapper;

    @Autowired
    private MinioService minioService;

    @Autowired
    private EmailService emailService;

    @Autowired
    private NotificationService notificationService;

    public ResponseEntity<?> createTask(TaskCreateRequest taskCreateRequest, MultipartFile documentLink){
        try{
            // xác định quyền của người dùng hiện tại.
            List<String> roles = infoCurrentUserService.getCurrentUserRoles();
            String power = "Admin"; // mặc định là admin.
            if(!roles.contains("Admin") && !roles.contains("Manager")){ // role là User
                // nếu là User thì phải là leader trong team
                UserEntity userEntity = userRepo.findByUsername(infoCurrentUserService.getCurrentUsername());
                List<UserTeamEntity> userTeamEntities = userEntity.getUserTeamEntities();
                Optional<UserTeamEntity> optionalUserTeam = userTeamEntities.stream()
                        .filter(ute -> ute.getTeam().getId() == taskCreateRequest.getTeamId())
                        .findFirst();
                if(optionalUserTeam.isPresent()){ // khác null => tìm thấy
                    power = optionalUserTeam.get().getRoleTeam();
                    if(!power.equals("Leader")){
                        ResponseEntity.status(HttpStatus.FORBIDDEN)
                                .body("bạn không phải admin hay leader của team!");
                    }
                }else{
                    return ResponseEntity.status(HttpStatus.NOT_FOUND)
                            .body("bạn không phải admin và cũng không thuộc team này!");
                }
            }

            // nếu đủ quyền thì xuống đây
            // xác định người được giao nhiệm vụ có nằm trong team này không
            UserTeamEntity userTeamEntity = userTeamRepo.findOneByTeam_IdAndUser_Id(taskCreateRequest.getTeamId(), taskCreateRequest.getAssignedToUserId());
            if(userTeamEntity == null){
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("người được giao nhiệm vụ không ở trong team.");
            }

            UserEntity userEntity = userRepo.findOneById(taskCreateRequest.getAssignedToUserId());
            TaskEntity taskEntity = modelMapper.map(taskCreateRequest, TaskEntity.class);
            taskEntity.setId(null); // vì modelmapper có trường hợp sẽ tự động set id cho entity vì bảng này liên quan đến nhiều bảng
            taskEntity.setAssignedTo(userEntity);
            taskEntity.setAssignedBy(userRepo.findByUsername(infoCurrentUserService.getCurrentUsername()));
            taskEntity.setTeam(teamRepo.findOneById(taskCreateRequest.getTeamId()));
            if(taskCreateRequest.getConfirmTime() == null){
                taskEntity.setConfirmTime(taskEntity.getEndDate());
            }
            else{
                taskEntity.setConfirmTime(LocalDateTime.now().plusHours(taskCreateRequest.getConfirmTime()));
            }

            // lưu link sản phẩm hoặc mẫu trên minio
            if(documentLink != null && !documentLink.isEmpty()){
                String linkDocument = minioService.uploadFile(documentLink, "document_link_of_task/team_id_" + taskCreateRequest.getTeamId() + "/assigned_to/" + taskCreateRequest.getAssignedToUserId());
                taskEntity.setDocumentLink(linkDocument);
            }

            taskRepo.save(taskEntity);

            // tính điểm cho người giao
            calculateScoreService.saveCalculateScore(3L,
                    0L,
                    "assign task",
                    taskEntity.getAssignedBy());

            // HTML nội dung email
            String html = "<h2>Thông báo từ phòng nhân sự TYP</h2>" +
                    "<p>Bạn có công việc mới cần được giao.</p>" +
                    "<p>Vui lòng truy cập trang web TYP để xác nhận!</p>";

            emailService.sendHtmlEmailWithAttachment(
                    userEntity.getEmail(),
                    "Thông báo tài khoản TYP",
                    html,
                    null
            );

            // thông báo realtime
            NotificationDTO notificationDTO = new NotificationDTO();
            notificationDTO.setRecipientId(taskEntity.getAssignedTo().getId());
            notificationDTO.setTitle("Bạn có công việc mới!");
            notificationDTO.setContent(taskEntity.getTaskName());
            notificationDTO.setInfoNotification(taskEntity);
            notificationService.sendNotification(notificationDTO);

            // bẳt đầu chạy thời gian để kiểm tra nếu người nhận không nhận việc.
            handleConfirmTaskTimeLate.scheduleTaskConfirmationCheck(taskEntity);
            // bắt đầu chạy thời gian để kiểm tra nếu người giao không xác nhận sau 7 ngày kết thúc deadline
            handleCompleteTaskTimeLate.scheduleTaskConfirmationCheck(taskEntity);

            return ResponseEntity.ok("successful!");

        }catch(Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


    // người được giao việc xác nhận xem có chấp nhận công việc được giao không.
    public ResponseEntity<?> confirmTask(ConfirmTaskDTO confirmTaskDTO){
        try{
            TaskEntity taskEntity = taskRepo.findOneById(confirmTaskDTO.getTaskId());

            if(taskEntity == null){
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body("task này không tồn tại!");
            }

            String username = infoCurrentUserService.getCurrentUsername();
            if(!username.equals(taskEntity.getAssignedTo().getUsername())){
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("bạn không được giao công việc này!");
            }

            if(!taskEntity.getStatus().equals("pending")){
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("task này đã được confirm!");
            }

            if(confirmTaskDTO.getStatus().equals("accepted") || confirmTaskDTO.getStatus().equals("rejected")){
                taskEntity.setStatus(confirmTaskDTO.getStatus());
                if(confirmTaskDTO.getStatus().equals("rejected")){
                    calculateScoreService.saveCalculateScore(0L,
                            5L,
                            "rejected task",
                            taskEntity.getAssignedTo());
                }
                else{
                    calculateScoreService.saveCalculateScore(2L, // cộng 2 điểm khuyến khích
                            0L,
                            "accepted task",
                            taskEntity.getAssignedTo());
                }
            }
            taskRepo.save(taskEntity);

            // HTML nội dung email
            String status = taskEntity.getStatus().equals("accepted") ? "Chấp nhận": "từ chối";
            String html = "<h2>Thông báo từ phòng nhân sự TYP</h2>" +
                    "<p>Công việc" + taskEntity.getTaskName() + " giao cho: " + taskEntity.getAssignedTo().getFullName() + "</p>" +
                    "<p>Người dùng đã" + status + "</p>" +
                    "<p>Vui lòng truy cập web TYP để xem chi tiết!</p>";

            emailService.sendHtmlEmailWithAttachment(
                    taskEntity.getAssignedBy().getEmail(),
                    "Thông báo tài khoản TYP",
                    html,
                    null
            );

            // thông báo realtime
            NotificationDTO notificationDTO = new NotificationDTO();
            notificationDTO.setRecipientId(taskEntity.getAssignedBy().getId());
            notificationDTO.setTitle("xác nhận " + taskEntity.getTaskName());
            notificationDTO.setContent("Công việc bạn giao cho " + taskEntity.getAssignedTo().getFullName() + " đã " + status);
            notificationDTO.setInfoNotification(taskEntity);
            notificationService.sendNotification(notificationDTO);

            return ResponseEntity.ok("successful!");

        }catch (Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


    // người giao việc xác nhận xem đã đã hoàn thành công việc hay chưa.
    public ResponseEntity<?> confirmCompleteTask(ConfirmTaskDTO confirmTaskDTO){
        try{
            TaskEntity taskEntity = taskRepo.findOneById(confirmTaskDTO.getTaskId());

            if(taskEntity == null){
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body("task này không tồn tại!");
            }

            String username = infoCurrentUserService.getCurrentUsername();
            if(!username.equals(taskEntity.getAssignedBy().getUsername())){
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("bạn không giao công việc này!");
            }

            if(taskEntity.getStatus().equals("completed") || taskEntity.getStatus().equals("not_completed")){
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("task này đã được confirm!");
            }

            if(confirmTaskDTO.getStatus().equals("completed") || confirmTaskDTO.getStatus().equals("not_completed")){
                taskEntity.setStatus(confirmTaskDTO.getStatus());

                if(confirmTaskDTO.getStatus().equals("completed")){
                    if(LocalDateTime.now().isAfter(taskEntity.getEndDate())){ // hoàn thành trước deadline
                        calculateScoreService.saveCalculateScore(10L,
                                0L,
                                "completed task before deadline",
                                taskEntity.getAssignedTo());
                    }
                    else{
                        calculateScoreService.saveCalculateScore(7L,
                                0L,
                                "completed task after deadline",
                                taskEntity.getAssignedTo());
                    }
                }
                else{
                    if(LocalDateTime.now().isAfter(taskEntity.getEndDate())){ // chưa hết deadline thì chưa được bấm chưa hoàn thành.
                        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                                .body("chưa hết thời gian công việc nên chưa thể nói người nhận không hoàn thành công việc!");
                    }
                    calculateScoreService.saveCalculateScore(0L,
                            10L, // thực ra là trừ 8 điểm do khi nhận việc đã được cộng 2 điểm rồi
                            "not completed task",
                            taskEntity.getAssignedTo());
                }
            }
            taskRepo.save(taskEntity);

            // HTML nội dung email
            String status = taskEntity.getStatus().equals("completed") ? "Hoàn thành": "Không hoàn thành";
            String html = "<h2>Thông báo từ phòng nhân sự TYP</h2>" +
                    "<p>Công việc" + taskEntity.getTaskName() + " được giao bởi: " + taskEntity.getAssignedBy().getFullName() + "</p>" +
                    "<p>Người giao đã" + status + "</p>" +
                    "<p>Vui lòng truy cập web TYP để xem chi tiết!</p>";

            emailService.sendHtmlEmailWithAttachment(
                    taskEntity.getAssignedBy().getEmail(),
                    "Thông báo tài khoản TYP",
                    html,
                    null
            );

            // thông báo realtime
            NotificationDTO notificationDTO = new NotificationDTO();
            notificationDTO.setRecipientId(taskEntity.getAssignedBy().getId());
            notificationDTO.setTitle("xác nhận " + taskEntity.getTaskName());
            notificationDTO.setContent("Công việc bạn giao cho " + taskEntity.getAssignedTo().getFullName() + " đã " + status);
            notificationDTO.setInfoNotification(taskEntity);
            notificationService.sendNotification(notificationDTO);

            return ResponseEntity.ok("successful!");

        }catch (Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


    public ResponseEntity<?> cancelAssignment(Long taskId){
        try{
            TaskEntity taskEntity = taskRepo.findOneById(taskId);
            UserEntity user = userRepo.findByUsername(infoCurrentUserService.getCurrentUsername());

            if(!user.getUsername().equals(taskEntity.getAssignedBy().getUsername())){
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("bạn không có quyền xóa task!");
            }

            if(taskEntity == null){
                return ResponseEntity.ok("task này đã bị xóa!");
            }

            taskRepo.delete(taskEntity);

            calculateScoreService.saveCalculateScore(0L,
                    3L, // thực ra là trừ 8 điểm do khi nhận việc đã được cộng 2 điểm rồi
                    "cancel task",
                    taskEntity.getAssignedBy());

            // HTML nội dung email
            String status = taskEntity.getStatus().equals("completed") ? "Hoàn thành": "Không hoàn thành";
            String html = "<h2>Thông báo từ phòng nhân sự TYP</h2>" +
                    "<p>Công việc" + taskEntity.getTaskName() + " được giao bởi: " + taskEntity.getAssignedBy().getFullName() + "</p>" +
                    "<p>Người giao đã hủy</p>" +
                    "<p>Vui lòng truy cập web TYP để xem chi tiết!</p>";

            emailService.sendHtmlEmailWithAttachment(
                    taskEntity.getAssignedBy().getEmail(),
                    "Thông báo tài khoản TYP",
                    html,
                    null
            );

            // thông báo realtime
            NotificationDTO notificationDTO = new NotificationDTO();
            notificationDTO.setRecipientId(taskEntity.getAssignedTo().getId());
            notificationDTO.setTitle("Hủy " + taskEntity.getTaskName());
            notificationDTO.setContent("Công việc bạn được giao bởi " + taskEntity.getAssignedBy().getFullName() + " đã bị hủy");
            notificationDTO.setInfoNotification(taskEntity);
            notificationService.sendNotification(notificationDTO);
            return ResponseEntity.ok("successful!");

        }catch(Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


    // hiển thị task của người nhận việc
    public ResponseEntity<?> displayTaskOfAssignee(){
        try{
            // lấy ra người dùng hiện tại
            UserEntity userEntity = userRepo.findByUsername(infoCurrentUserService.getCurrentUsername());

            List<TaskEntity> taskEntities = taskRepo.findAllByAssignedTo(userEntity);
            List<TaskEntity> taskResponse = new ArrayList<>();
            // lọc ra những công việc chưa hoàn thành hoặc đang chờ chấp nhận
            for(TaskEntity taskEntity: taskEntities){
                if(taskEntity.getStatus().equals("pending") || taskEntity.getStatus().equals("accepted")){
                    taskResponse.add(taskEntity);
                }
            }

            // sắp xếp theo thời gian kết thúc công việc sớm nhất đứng đầu
            taskResponse.sort(Comparator.comparing(TaskEntity::getEndDate));
            return ResponseEntity.ok(taskResponse);

        }catch(Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


    // hiển thị task của người giao việc.
    public ResponseEntity<?> displayTaskOfAssignor(){
        try{
            // lấy ra người dùng hiện tại
            UserEntity userEntity = userRepo.findByUsername(infoCurrentUserService.getCurrentUsername());
            List<TaskEntity> taskEntities = taskRepo.findAllByAssignedBy(userEntity);

            // sắp xếp theo thời gian công việc kết thúc muộn nhất đứng đầu.
            taskEntities.sort(Comparator.comparing(TaskEntity::getEndDate).reversed());
            return ResponseEntity.ok(taskEntities);

        }catch(Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


    public ResponseEntity<?> displayAllTaskOfUserCurrent(){
        try{
            UserEntity userEntity = userRepo.findByUsername(infoCurrentUserService.getCurrentUsername());
            List<TaskEntity> taskEntities = taskRepo.findAllByAssignedByOrAssignedTo(userEntity, userEntity);

            // sắp xếp theo thời gian công việc kết thúc muộn nhất đứng đầu.
            taskEntities.sort(Comparator.comparing(TaskEntity::getEndDate).reversed());
            List<TaskResponse> taskResponses = new ArrayList<>();
            for(TaskEntity taskEntity: taskEntities){
                TaskResponse taskResponse = modelMapper.map(taskEntity, TaskResponse.class);
                taskResponse.setAssignedBy(taskEntity.getAssignedBy().getFullName());
                taskResponse.setAssignedTo(taskEntity.getAssignedTo().getFullName());
                taskResponse.setTeamId(taskEntity.getTeam().getId());
                taskResponses.add(taskResponse);
            }

            return ResponseEntity.ok(taskResponses);

        }catch(Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


    public ResponseEntity<?> displayById(Long id){
        try{
            TaskEntity taskEntity = taskRepo.findOneById(id);
            if(taskEntity == null){
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("task này không tồn tại!");
            }
            TaskResponse taskResponse = modelMapper.map(taskEntity, TaskResponse.class);
            taskResponse.setAssignedBy(taskEntity.getAssignedBy().getFullName());
            taskResponse.setAssignedTo(taskEntity.getAssignedTo().getFullName());
            taskResponse.setTeamId(taskEntity.getTeam().getId());
            taskResponse.setAssignor(modelMapper.map(taskEntity.getAssignedBy(), UserResponse.class));
            taskResponse.setAssignee(modelMapper.map(taskEntity.getAssignedTo(), UserResponse.class));

            return ResponseEntity.ok(taskResponse);

        }catch(Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


    public ResponseEntity<?> filterTask(TaskDisplayRequest taskDisplayRequest){
        try{
            List<TaskEntity> taskEntities = taskRepoCustom.findByFields(taskDisplayRequest);
            List<TaskResponse> taskResponses = new ArrayList<>();
            for(TaskEntity taskEntity: taskEntities){
                TaskResponse taskResponse = modelMapper.map(taskEntity, TaskResponse.class);
                taskResponse.setAssignedBy(taskEntity.getAssignedBy().getFullName());
                taskResponse.setAssignedTo(taskEntity.getAssignedTo().getFullName());
                taskResponse.setTeamId(taskEntity.getTeam().getId());
                taskResponses.add(taskResponse);
            }
            return ResponseEntity.ok(taskResponses);

        }catch(Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


}
