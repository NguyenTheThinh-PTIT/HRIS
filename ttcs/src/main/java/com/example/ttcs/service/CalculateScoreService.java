package com.example.ttcs.service;

import com.example.ttcs.model.entity.CalculateScoreEntity;
import com.example.ttcs.model.entity.UserEntity;
import com.example.ttcs.repo.CalculateScoreRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class CalculateScoreService {

    @Autowired
    private CalculateScoreRepo calculateScoreRepo;

    public void saveCalculateScore(Long plusScore,
                                   Long minusScore,
                                   String reason,
                                   UserEntity user){
        CalculateScoreEntity calculateScoreEntity = new CalculateScoreEntity();
        calculateScoreEntity.setPlusScore(plusScore);
        calculateScoreEntity.setMinusScore(minusScore);
        calculateScoreEntity.setReason(reason);
        calculateScoreEntity.setUser(user);
        calculateScoreRepo.save(calculateScoreEntity);
    }

}
