package com.example.ttcs.service;

import com.example.ttcs.model.DTO.ConfirmTaskDTO;
import com.example.ttcs.model.Request.TaskCreateRequest;
import com.example.ttcs.model.entity.TaskEntity;
import com.example.ttcs.model.entity.TeamEntity;
import com.example.ttcs.model.entity.UserEntity;
import com.example.ttcs.model.entity.UserTeamEntity;
import com.example.ttcs.repo.TaskRepo;
import com.example.ttcs.repo.TeamRepo;
import com.example.ttcs.repo.UserRepo;
import com.example.ttcs.repo.UserTeamRepo;
import com.example.ttcs.service.securityService.InfoCurrentUserService;
import com.example.ttcs.util.TaskScheduler;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

@Service
public class TaskService {

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private TeamRepo teamRepo;

    @Autowired
    private TaskRepo taskRepo;

    @Autowired
    private UserTeamRepo userTeamRepo;

    @Autowired
    private TaskScheduler taskScheduler;

    @Autowired
    private InfoCurrentUserService infoCurrentUserService;

    @Autowired
    private ModelMapper modelMapper;

    @Autowired
    private MinioService minioService;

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

            // bẳt đầu chạy thời gian để kiểm tra nếu người nhận không nhận việc.
            taskScheduler.scheduleTaskConfirmationCheck(taskEntity);
            return ResponseEntity.ok("successful!");

        }catch(Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


    public ResponseEntity<?> confirmTask(ConfirmTaskDTO confirmTaskDTO){
        try{
            TaskEntity taskEntity = taskRepo.findOneById(confirmTaskDTO.getTaskId());

            if(taskEntity == null){
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body("task này không tồn tại!");
            }

            String username = infoCurrentUserService.getCurrentUsername();
            if(username.equals(taskEntity.getAssignedTo().getUsername())){
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("bạn không được giao công việc này!");
            }

            if(!taskEntity.getStatus().equals("pending")){
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("task này đã được confirm!");
            }

            taskEntity.setStatus(confirmTaskDTO.getStatus());
            taskRepo.save(taskEntity);

            return ResponseEntity.ok("successful!");

        }catch (Exception e){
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


}
