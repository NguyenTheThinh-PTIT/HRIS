package com.example.ttcs.util;

import com.example.ttcs.model.DTO.NotificationDTO;
import com.example.ttcs.model.entity.CalculateScoreEntity;
import com.example.ttcs.model.entity.TaskEntity;
import com.example.ttcs.repo.CalculateScoreRepo;
import com.example.ttcs.repo.TaskRepo;
import com.example.ttcs.repo.UserRepo;
import com.example.ttcs.service.EmailService;
import com.example.ttcs.service.NotificationService;
import org.checkerframework.checker.units.qual.A;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

@Component
public class HandleConfirmTaskTimeLate {

    private final ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(10); // 10 threads song song

    @Autowired
    private TaskRepo taskRepository;

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private CalculateScoreRepo calculateScoreRepo;

    @Autowired
    private EmailService emailService;

    @Autowired
    private NotificationService notificationService;

    public void scheduleTaskConfirmationCheck(TaskEntity task) {
        try{
            LocalDateTime now = LocalDateTime.now();
            if(task.getConfirmTime() == null){
                return;
            }
            long delayMillis = Duration.between(now, task.getConfirmTime()).toMillis();

            if (delayMillis <= 0) {
                // Nếu deadline đã qua (trường hợp hiếm), xử lý ngay
                handleExpiredTask(task);
                return;
            }

            scheduler.schedule(() -> handleExpiredTask(task), delayMillis, TimeUnit.MILLISECONDS);
        }catch (Exception e){

        }
    }

    private void handleExpiredTask(TaskEntity task) {
        try{
            Optional<TaskEntity> optionalTask = taskRepository.findById(task.getId());
            if (optionalTask.isPresent()) {
                TaskEntity taskEntity = optionalTask.get();
                if (taskEntity.getStatus().equals("pending")) { // nếu người nhận nhận rồi thì thôi (status sẽ chuyển sang accepted)
                    taskEntity.setStatus("rejected");
                    taskRepository.save(taskEntity);

                    // trừ điểm gấp đôi khi người được giao từ chối trong thời gian dealine.
                    CalculateScoreEntity calculateScoreEntity = new CalculateScoreEntity();
                    calculateScoreEntity.setPlusScore(0L);
                    calculateScoreEntity.setMinusScore(10L);
                    calculateScoreEntity.setReason("không confirm công việc sau deadline confirm");
                    calculateScoreEntity.setUser(task.getAssignedTo());
                    calculateScoreRepo.save(calculateScoreEntity);

                    // thông báo cho email người giao.
                    // HTML nội dung email
                    String html = "<h2>Thông báo từ phòng nhân sự TYP</h2>" +
                            "<p>Công việc" + taskEntity.getTaskName() + " được giao bởi: " + taskEntity.getAssignedBy().getFullName() + "</p>" +
                            "<p>đã tự động chuyển về trạng thái từ chối vì bạn đã quá thời gian xác nhận công việc</p>" +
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
                    notificationDTO.setTitle("Từ chối công việc " + taskEntity.getTaskName());
                    notificationDTO.setContent("Công việc bạn được giao bởi " + taskEntity.getAssignedBy().getFullName() + " đã quá thời gian xác nhận");
                    notificationDTO.setInfoNotification(taskEntity);
                    notificationService.sendNotification(notificationDTO);
                }
            }
        }catch (Exception e){

        }
    }
}

