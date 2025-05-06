package com.example.ttcs.repo;

import com.example.ttcs.model.entity.CalculateScoreEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CalculateScoreRepo extends JpaRepository<CalculateScoreEntity, Long> {



}
