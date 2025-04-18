package com.example.ttcs.service;

import com.example.ttcs.model.Request.TeamCreateRequest;
import com.example.ttcs.model.Request.TeamUpdateRequest;
import com.example.ttcs.model.Response.TeamResponse;
import com.example.ttcs.model.entity.TeamEntity;
import com.example.ttcs.repo.TeamRepo;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class TeamService {

    @Autowired
    private TeamRepo teamRepo;

    @Autowired
    private ModelMapper modelMapper;

    public ResponseEntity<?> displayTeam(){
        try{
            List<TeamEntity> teamEntities = teamRepo.findAll();
            List<TeamResponse> teamResponses = new ArrayList<>();
            for(TeamEntity teamEntity: teamEntities){
                teamResponses.add(modelMapper.map(teamEntity, TeamResponse.class));
            }
            return ResponseEntity.ok(teamResponses);

        }catch(Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


    public ResponseEntity<?> createTeam(TeamCreateRequest teamCreateRequest){
        try{
            TeamEntity teamEntity = modelMapper.map(teamCreateRequest, TeamEntity.class);
            teamRepo.save(teamEntity);

            return ResponseEntity.ok("successful!");

        }catch(Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


    public ResponseEntity<?> updateTeam(TeamUpdateRequest teamUpdateRequest){
        try{
            TeamEntity teamEntity = modelMapper.map(teamUpdateRequest, TeamEntity.class);
            teamRepo.save(teamEntity);

            return ResponseEntity.ok("successful!");

        }catch(Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }

}
