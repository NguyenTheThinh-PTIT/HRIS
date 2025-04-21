package com.example.ttcs.controller.api;

import com.example.ttcs.model.DTO.UpdateRoleTeamDTO;
import com.example.ttcs.model.Request.AdduserTeamRequest;
import com.example.ttcs.model.Request.KickUserTeamRequest;
import com.example.ttcs.model.Request.TeamCreateRequest;
import com.example.ttcs.model.Request.TeamUpdateRequest;
import com.example.ttcs.service.TeamService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Repository;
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

    @PostMapping("/add_member_team")
    public ResponseEntity<?> addMember(@RequestBody AdduserTeamRequest adduserTeamRequest){
        return teamService.addUserTeam(adduserTeamRequest);
    }

    @PutMapping("/kick_member_team")
    public ResponseEntity<?> kickMember(@RequestBody KickUserTeamRequest kickUserTeamRequest){
        return teamService.kickUserTeam(kickUserTeamRequest);
    }

    @PutMapping("/update_role")
    public ResponseEntity<?> updateRole(@RequestBody UpdateRoleTeamDTO updateRoleTeamDTO){
        return teamService.updateRole(updateRoleTeamDTO);
    }

}
