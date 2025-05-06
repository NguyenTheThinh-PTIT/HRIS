package com.example.ttcs.util;

import com.example.ttcs.model.DTO.NotificationDTO;
import com.example.ttcs.model.entity.CalculateScoreEntity;
import com.example.ttcs.model.entity.TaskEntity;
import com.example.ttcs.repo.CalculateScoreRepo;
import com.example.ttcs.repo.TaskRepo;
import com.example.ttcs.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

@Component
public class HandleCompleteTaskTimeLate {

    private final ScheduledExecutorService scheduler = Executors.newScheduledThreadPool(10); // 10 threads song song

    @Autowired
    private TaskRepo taskRepository;

    @Autowired
    private CalculateScoreRepo calculateScoreRepo;

    @Autowired
    private NotificationService notificationService;

    public void scheduleTaskConfirmationCheck(TaskEntity task) {
        try{
            LocalDateTime now = LocalDateTime.now();
            if(task.getConfirmTime() == null){
                return;
            }
            // sau 7 ngày mà không xác nhận thì sẽ xử phạt cả người giao lẫn người nhận task, cập nhật status thành not_completed
            long delayMillis = Duration.between(now, task.getEndDate().plusDays(7)).toMillis();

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
                if (!taskEntity.getStatus().equals("completed") && !taskEntity.getStatus().equals("not_completed")) { // nếu người nhận nhận rồi thì thôi (status sẽ chuyển sang accepted)
                    taskEntity.setStatus("not_completed");
                    taskRepository.save(taskEntity);

                    // trừ điểm khi người giao không xác nhận cho người nhận thì trừ 5 điểm cho người giao và người nhận không được cộng và không trừ
                    CalculateScoreEntity calculateScoreEntity = new CalculateScoreEntity();
                    calculateScoreEntity.setPlusScore(0L);
                    calculateScoreEntity.setMinusScore(5L); // thực chất là trừ 2 điểm vì đã được cộng 3 điểm rồi
                    calculateScoreEntity.setReason("not comfirm complete by assignor");
                    calculateScoreEntity.setUser(taskEntity.getAssignedBy());
                    calculateScoreRepo.save(calculateScoreEntity);

                    // thông báo cho người giao và người nhận.
                    // thông báo realtime cho người giao
                    NotificationDTO notificationDTO = new NotificationDTO();
                    notificationDTO.setRecipientId(taskEntity.getAssignedBy().getId());
                    notificationDTO.setTitle("không xác nhận hoàn thành công việc " + taskEntity.getTaskName());
                    notificationDTO.setContent("Công việc bạn giao cho " + taskEntity.getAssignedTo().getFullName() + " đã quá thời gian xác nhận");
                    notificationDTO.setInfoNotification(taskEntity);
                    notificationService.sendNotification(notificationDTO);

                    // thông báo realtime cho người nhận
                    notificationDTO.setRecipientId(taskEntity.getAssignedTo().getId());
                    notificationDTO.setTitle("người giao không xác nhận hoàn thành công việc " + taskEntity.getTaskName());
                    notificationDTO.setContent("Công việc bạn được giao bởi " + taskEntity.getAssignedTo().getFullName() + " đã quá thời gian xác nhận và không được người giao xác nhận");
                    notificationDTO.setInfoNotification(taskEntity);
                    notificationService.sendNotification(notificationDTO);
                }
            }
        }catch (Exception e){

        }
    }

}
