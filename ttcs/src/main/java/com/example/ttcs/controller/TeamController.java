package com.example.ttcs.controller;

import com.example.ttcs.service.TeamService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/team/display")
public class TeamController {

    @Autowired
    private TeamService teamService;

    @GetMapping("/all")
    public ResponseEntity<?> display(){
        return teamService.displayTeam();
    }

    @GetMapping("/{teamId}")
    public  ResponseEntity<?> displayByTeamId(@PathVariable Long teamId){
        return teamService.displayUserTeamByTeamId(teamId);
    }

}
