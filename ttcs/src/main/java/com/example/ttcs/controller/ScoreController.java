package com.example.ttcs.controller;

import com.example.ttcs.service.CalculateScoreService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/score")
public class ScoreController {

    @Autowired
    private CalculateScoreService calculateScoreService;

    @GetMapping("/display/score_of_month")
    public ResponseEntity<?> displayAllScoreOfCurrentUser(){
        return calculateScoreService.displayAllScoreOfCurrentUser();
    }

    @GetMapping("/display/history_calculate_score/{startTime}/{endTime}")
    public ResponseEntity<?> displayHistory(@PathVariable LocalDate startTime,
                                            @PathVariable LocalDate endTime){
        return calculateScoreService.displayHistoryCalculateScoreOfMonth(startTime, endTime);
    }

    @GetMapping("/display/rank_of_last_month")
    public ResponseEntity<?> displayRank(){
        return calculateScoreService.displayRankOfMonth();
    }

    @PostMapping("/calculate")
    public void calculate(){
        calculateScoreService.calculateScore();
    }

}
