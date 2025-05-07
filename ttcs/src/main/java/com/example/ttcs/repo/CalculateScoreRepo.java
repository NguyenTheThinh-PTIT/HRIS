package com.example.ttcs.repo;

import com.example.ttcs.model.entity.CalculateScoreEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface CalculateScoreRepo extends JpaRepository<CalculateScoreEntity, Long> {

    List<CalculateScoreEntity> findAllByCreatedAtBetween(LocalDateTime start, LocalDateTime end);

}
