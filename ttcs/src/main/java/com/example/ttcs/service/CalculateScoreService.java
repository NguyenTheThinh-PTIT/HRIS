package com.example.ttcs.service;

import com.example.ttcs.model.DTO.NotificationDTO;
import com.example.ttcs.model.Response.ScoreResponse;
import com.example.ttcs.model.entity.CalculateScoreEntity;
import com.example.ttcs.model.entity.ScoreEntity;
import com.example.ttcs.model.entity.UserEntity;
import com.example.ttcs.repo.CalculateScoreRepo;
import com.example.ttcs.repo.ScoreRepo;
import com.example.ttcs.repo.UserRepo;
import com.example.ttcs.service.securityService.InfoCurrentUserService;
import org.checkerframework.checker.units.qual.A;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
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
    private NotificationService notificationService;

    @Autowired
    private InfoCurrentUserService infoCurrentUserService;

    @Autowired
    private ModelMapper modelMapper;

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

        // lấy thời gian mùng 1 tháng hiện tại
        LocalDateTime endTime = LocalDate.now()
                .withDayOfMonth(1).atStartOfDay();
        // lấy thời gian mùng 1 tháng trước
        LocalDateTime startTime = LocalDate.now()
                .withDayOfMonth(1)            // chuyển về mùng 1 tháng hiện tại
                .minusMonths(1)               // trừ 1 tháng
                .atStartOfDay();              // đặt thời gian về 00:00

        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM");
        // lấy hết user ra để tính điểm hàng tháng
        List<UserEntity> userEntities = userRepo.findAll();
        for(UserEntity user: userEntities){
            if(!user.getRoles().contains("Admin") && !user.getRoles().contains("Manager") && user.getIsDelete() != 1){
                List<CalculateScoreEntity> calculateScoreEntities = calculateScoreRepo.findAllByUserAndCreatedAtBetween(user, startTime, endTime);

                Long score = 0L;
                for(CalculateScoreEntity calculateScoreEntity: calculateScoreEntities){
                    score += (calculateScoreEntity.getPlusScore() + calculateScoreEntity.getMinusScore());
                }

                ScoreEntity scoreEntity = new ScoreEntity();
                String month = LocalDate.now().withDayOfMonth(1).minusMonths(1).format(formatter);
                scoreEntity.setMonth(month);
                scoreEntity.setScoreMonth(score);
                scoreEntity.setUser(user);

                Boolean exists = scoreRepo.existsByUserAndMonth(user, month);
                if (!exists){
                    scoreRepo.save(scoreEntity);

                    // thông báo realtime
                    NotificationDTO notificationDTO = new NotificationDTO();
                    notificationDTO.setRecipientId(user.getId());
                    notificationDTO.setTitle("Tính điểm tháng " + month);
                    notificationDTO.setContent("Tháng " + month + " bạn tích lũy được " + score + " điểm");
                    notificationDTO.setInfoNotification(scoreEntity);
                    notificationService.sendNotification(notificationDTO);
                }
            }
        }

    }


    @Scheduled(cron = "0 0 1 1 * ?") // 1h sáng ngày 1 hàng tháng
    public void calculateScore(){
        createScore();
    }


    public ResponseEntity<?> displayHistoryCalculateScoreOfMonth(LocalDate startTime, LocalDate endTime){
        try{
            // lấy người dùng hiện tại
            UserEntity user = userRepo.findByUsername(infoCurrentUserService.getCurrentUsername());
            List<CalculateScoreEntity> calculateScoreEntities = calculateScoreRepo.findAllByUserAndCreatedAtBetween(user, startTime.atStartOfDay(), endTime.atStartOfDay());
            return ResponseEntity.ok(calculateScoreEntities);

        }catch (Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


    public ResponseEntity<?> displayRankOfMonth(){
        try{
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM");
            String today = LocalDate.now().minusMonths(1).format(formatter);
            List<ScoreEntity> scoreEntities = scoreRepo.findAllByMonthOrderByScoreMonthDesc(today);
            List<ScoreResponse> scoreResponses = new ArrayList<>();
            for(ScoreEntity scoreEntity: scoreEntities){
                ScoreResponse scoreResponse = modelMapper.map(scoreEntity, ScoreResponse.class);
                scoreResponses.add(scoreResponse);
            }

            return ResponseEntity.ok(scoreResponses);

        }catch (Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


}
