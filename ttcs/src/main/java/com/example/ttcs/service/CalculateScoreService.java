package com.example.ttcs.service;

import com.example.ttcs.model.entity.CalculateScoreEntity;
import com.example.ttcs.model.entity.ScoreEntity;
import com.example.ttcs.model.entity.UserEntity;
import com.example.ttcs.repo.CalculateScoreRepo;
import com.example.ttcs.repo.ScoreRepo;
import com.example.ttcs.repo.UserRepo;
import com.example.ttcs.service.securityService.InfoCurrentUserService;
import org.checkerframework.checker.units.qual.A;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class CalculateScoreService {

    @Autowired
    private CalculateScoreRepo calculateScoreRepo;

    @Autowired
    private ScoreRepo scoreRepo;

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private InfoCurrentUserService infoCurrentUserService;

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


    public ResponseEntity<?> displayAllScoreOfCurrentUser(){
        try{
            List<ScoreEntity> scoreEntities = scoreRepo.findAllByUser(userRepo.findByUsername(infoCurrentUserService.getCurrentUsername()));
            return ResponseEntity.ok(scoreEntities);

        }catch (Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


    private void createScore(){
        // lấy thời gian hiện tại
        LocalDateTime endTime = LocalDate.now()
                .withDayOfMonth(1).atStartOfDay();
        // lấy thời gian mùng 1 tháng trước
        LocalDateTime startTime = LocalDate.now()
                .withDayOfMonth(1)            // chuyển về mùng 1 tháng hiện tại
                .minusMonths(1)               // trừ 1 tháng
                .atStartOfDay();              // đặt thời gian về 00:00
        List<CalculateScoreEntity> calculateScoreEntities = calculateScoreRepo.findAllByCreatedAtBetween(startTime, endTime);

        Long score = 0L;
        for(CalculateScoreEntity calculateScoreEntity: calculateScoreEntities){
            score += (calculateScoreEntity.getPlusScore() + calculateScoreEntity.getMinusScore());
        }
        ScoreEntity scoreEntity = new ScoreEntity();
//        scoreEntity.setMonth(LocalDate.now().withDayOfMonth(1).minusMonths(1));
    }


//    public ResponseEntity<?> displayHistoryCalculateScoreOfMonth(){
//        try{
//
//
//        }catch (Exception e){
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                    .body(e.getMessage());
//        }
//    }


//    public ResponseEntity<?> displayRankOfMonth(){
//        try{
//
//
//        }catch (Exception e){
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                    .body(e.getMessage());
//        }
//    }


}
