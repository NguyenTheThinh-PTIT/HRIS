package com.example.ttcs.repo;

import com.example.ttcs.model.entity.NotificationEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepo extends JpaRepository<NotificationEntity, Long> {

    List<NotificationEntity> findByUserEntity_IdOrderByCreatedAtDesc(Long recipientId);

}
