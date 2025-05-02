package com.example.ttcs.service;

import com.example.ttcs.model.DTO.NotificationDTO;
import com.example.ttcs.model.entity.NotificationEntity;
import com.example.ttcs.model.entity.UserEntity;
import com.example.ttcs.repo.NotificationRepo;
import com.example.ttcs.repo.UserRepo;
import com.example.ttcs.service.securityService.InfoCurrentUserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepo notificationRepository;

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private InfoCurrentUserService infoCurrentUserService;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    public void sendNotification(NotificationDTO notificationDTO) {
        try{
            UserEntity recipient = userRepo.findOneById(notificationDTO.getRecipientId());
            if(recipient == null){
                return;
            }

            NotificationEntity notification = new NotificationEntity();
            notification.setUserEntity(recipient);
            notification.setTitle(notificationDTO.getTitle());
            notification.setContent(notificationDTO.getContent());
            notificationRepository.save(notification);

            // gửi realtime qua WebSocket
            messagingTemplate.convertAndSendToUser(
                    notification.getUserEntity().getUsername(),
                    "/queue/notifications",
                    notification
            );

        }catch (Exception e){
        }

    }

    public ResponseEntity<?> getNotifications() {
        try{
            UserEntity user = userRepo.findByUsername(infoCurrentUserService.getCurrentUsername());

            return ResponseEntity.ok(notificationRepository.findByUserEntity_IdOrderByCreatedAtDesc(user.getId()));

        }catch (Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }

    }
}

