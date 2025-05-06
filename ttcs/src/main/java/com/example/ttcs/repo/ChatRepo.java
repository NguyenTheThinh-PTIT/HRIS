package com.example.ttcs.repo;

import com.example.ttcs.model.entity.MessageEntity;
import com.example.ttcs.model.entity.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ChatRepo extends JpaRepository<MessageEntity, Long> {

    @Query("SELECT m FROM MessageEntity m " +
            "WHERE ((m.sender = :user1 AND m.receiver = :user2) OR (m.sender = :user2 AND m.receiver = :user1)) " +
            "AND m.task.id = :taskId " +
            "ORDER BY m.createdAt DESC")
    List<MessageEntity> findChatHistoryBetweenTwoUsersInTask(
            @Param("user1") UserEntity user1,
            @Param("user2") UserEntity user2,
            @Param("taskId") Long taskId
    );

}
