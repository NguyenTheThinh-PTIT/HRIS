package com.example.ttcs.service;

import com.example.ttcs.model.DTO.ChatHistoryDTO;
import com.example.ttcs.model.DTO.ChatMessageDTO;
import com.example.ttcs.model.Response.MessageResponse;
import com.example.ttcs.model.entity.MessageEntity;
import com.example.ttcs.model.entity.TaskEntity;
import com.example.ttcs.model.entity.TeamEntity;
import com.example.ttcs.model.entity.UserEntity;
import com.example.ttcs.repo.ChatRepo;
import com.example.ttcs.repo.TaskRepo;
import com.example.ttcs.repo.UserRepo;
import org.apache.catalina.User;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.Principal;
import java.util.ArrayList;
import java.util.List;

@Service
public class MessageService {

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private TaskRepo taskRepo;

    @Autowired
    private ChatRepo chatRepo;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private ModelMapper modelMapper;

    @Transactional // mở transactional ở đây để có thể truy cập được vào các oneToMany, vì trong đó dùng lazy nên nếu không có transactional thì sẽ đóng transaction khi vừa gọi hàm find xong.
    public ResponseEntity<?> saveMessage(ChatMessageDTO chatMessageDTO, Principal principal){
        try{

            MessageEntity chatMessage = new MessageEntity();
            UserEntity sender = userRepo.findByUsername(chatMessageDTO.getSender());
            UserEntity receiver = userRepo.findByUsername(chatMessageDTO.getReceiver());
            TaskEntity task = taskRepo.findOneById(chatMessageDTO.getTaskId());

            if(task.getStatus().equals("pending")){
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("người dùng chưa xác nhận công việc này!");
            }

            chatMessage.setSender(sender);
            chatMessage.setReceiver(receiver);
            chatMessage.setTask(task);
            chatMessage.setContent(chatMessageDTO.getContent());
            chatMessage.setType(chatMessageDTO.getType());

            sender.getSentMessages().add(chatMessage);
            receiver.getReceivedMessages().add(chatMessage);
            task.getMessageEntities().add(chatMessage);
            chatRepo.save(chatMessage);

            // Gửi cho người nhận
            messagingTemplate.convertAndSendToUser(
                    chatMessageDTO.getReceiver(),
                    "/queue/messages",
                    chatMessageDTO
            );

            return ResponseEntity.ok("successful!");

        }catch (Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


    public ResponseEntity<?> displayChatHistory(String sender1, String receiver1, Long taskId1){
        try{
            UserEntity sender = userRepo.findByUsername(sender1);
            UserEntity receiver = userRepo.findByUsername(receiver1);
            TaskEntity task = taskRepo.findOneById(taskId1);
            if (task == null || sender == null || receiver == null) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("bạn không phải người làm task này!");
            }
            List<MessageEntity> messageEntityList = chatRepo.findChatHistoryBetweenTwoUsersInTask(
                    sender,
                    receiver,
                    task.getId());
            List<MessageResponse> messageResponses = new ArrayList<>();
            for(MessageEntity messageEntity: messageEntityList){
                MessageResponse messageResponse = modelMapper.map(messageEntity, MessageResponse.class);
                messageResponse.setSender(messageEntity.getSender().getUsername());
                messageResponse.setReceiver(messageEntity.getReceiver().getUsername());
                messageResponses.add(messageResponse);
            }
            return ResponseEntity.ok(messageResponses);

        }catch (Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }

}
