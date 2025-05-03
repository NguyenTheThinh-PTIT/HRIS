package com.example.ttcs.util;

import com.example.ttcs.model.entity.TaskEntity;
import com.example.ttcs.repo.TaskRepo;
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

                    // trừ điểm gấp đôi khi người được giao từ chối trong thời gian dealine.
                    // thông báo cho email người giao và người nhận.
                }
            }
        }catch (Exception e){

        }
    }

}
