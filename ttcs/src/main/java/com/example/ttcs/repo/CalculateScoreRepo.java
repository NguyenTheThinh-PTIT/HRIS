package com.example.ttcs.repo;

import com.example.ttcs.model.entity.CalculateScoreEntity;
import com.example.ttcs.model.entity.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface CalculateScoreRepo extends JpaRepository<CalculateScoreEntity, Long> {

    List<CalculateScoreEntity> findAllByUserAndCreatedAtBetween(UserEntity user, LocalDateTime start, LocalDateTime end);

}
