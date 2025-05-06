package com.example.ttcs.repo;

import com.example.ttcs.model.entity.MessageEntity;
import com.example.ttcs.model.entity.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChatRepo extends JpaRepository<MessageEntity, Long> {

    List<MessageEntity> findBySenderAndReceiverAndTask_IdOrderByCreatedAtDesc(UserEntity sender, UserEntity receiver, Long taskId);

}
