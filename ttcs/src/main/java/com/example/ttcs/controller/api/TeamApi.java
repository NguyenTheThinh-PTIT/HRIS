package com.example.ttcs.controller.api;

import com.example.ttcs.model.Request.TeamCreateRequest;
import com.example.ttcs.model.Request.TeamUpdateRequest;
import com.example.ttcs.service.TeamService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/team")
public class TeamApi {

    @Autowired
    private TeamService teamService;

    @PostMapping("/create_team")
    public ResponseEntity<?> create(@RequestBody TeamCreateRequest teamCreateRequest){
        return teamService.createTeam(teamCreateRequest);
    }

    @PutMapping("/update_team")
    public ResponseEntity<?> update(@RequestBody TeamUpdateRequest teamUpdateRequest){
        return teamService.updateTeam(teamUpdateRequest);
    }

}
