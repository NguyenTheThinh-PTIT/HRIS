package com.example.ttcs.repo;

import com.example.ttcs.model.entity.ScoreEntity;
import com.example.ttcs.model.entity.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ScoreRepo extends JpaRepository<ScoreEntity, Long> {

    List<ScoreEntity> findAllByUser(UserEntity user);
    Boolean existsByUserAndMonth(UserEntity user, String month);
    List<ScoreEntity> findAllByMonthOrderByScoreMonthDesc(String month);

}
