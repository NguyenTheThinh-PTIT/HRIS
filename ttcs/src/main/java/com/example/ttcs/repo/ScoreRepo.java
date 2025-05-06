package com.example.ttcs.repo;

import com.example.ttcs.model.entity.ScoreEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ScoreRepo extends JpaRepository<ScoreEntity, Long> {
}
