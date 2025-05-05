package com.example.ttcs.controller;

import com.example.ttcs.model.DTO.ChatMessageDTO;
import com.example.ttcs.model.entity.MessageEntity;
import com.example.ttcs.repo.ChatRepo;
import com.example.ttcs.service.MessageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.RestController;

import java.security.Principal;

@RestController
public class ChatController {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private MessageService messageService;

    @MessageMapping("/chat.send") // Client sẽ gửi đến /app/chat.send
    public void sendMessage(@Payload ChatMessageDTO chatMessageDTO, Principal principal) {
        System.out.println("Nhận tin nhắn: " + chatMessageDTO);
        System.out.println("Principal: " + principal.getName()); // để biết có được gán không
        messageService.saveMessage(chatMessageDTO, principal);
    }

}
