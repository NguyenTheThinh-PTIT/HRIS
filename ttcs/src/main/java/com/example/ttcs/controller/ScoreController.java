package com.example.ttcs.controller;

import com.example.ttcs.service.CalculateScoreService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/score")
public class ScoreController {

    @Autowired
    private CalculateScoreService calculateScoreService;

    @GetMapping("/display/score_of_month")
    private ResponseEntity<?> displayAllScoreOfCurrentUser(){
        return calculateScoreService.displayAllScoreOfCurrentUser();
    }

    @PostMapping("/calculate")
    public void calculate(){
        calculateScoreService.calculateScore();
    }

}
