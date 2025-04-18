package com.example.ttcs.service;

import com.example.ttcs.model.Response.UserResponse;
import com.example.ttcs.model.entity.UserEntity;
import com.example.ttcs.repo.UserRepo;
import com.example.ttcs.service.securityService.InfoCurrentUserService;
import org.apache.tomcat.util.modeler.modules.ModelerSource;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class UserService {

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private InfoCurrentUserService infoCurrentUserService;

    @Autowired
    private ModelMapper modelMapper;

    public ResponseEntity<?> displayInfoCurrentUser(){
        try{
            // lấy thông tin của người dùng hiện tại
            UserEntity userEntity = userRepo.findByUsername(infoCurrentUserService.getCurrentUsername());

            UserResponse userResponse = modelMapper.map(userEntity, UserResponse.class);
            userResponse.setUserTeamEntities(userEntity.getUserTeams());
            return ResponseEntity.ok(userResponse);

        }catch(Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


    public ResponseEntity<?> displayUserById(Long id){
        try{
            UserEntity userEntity = userRepo.findOneById(id);

            UserResponse userResponse = modelMapper.map(userEntity, UserResponse.class);
            userResponse.setUserTeamEntities(userEntity.getUserTeams());
            return ResponseEntity.ok(userResponse);

        }catch(Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


    public ResponseEntity<?> displayAllInfoOfUser(){
        try{
            List<UserEntity> userEntities = userRepo.findAll();
            List<UserResponse> userResponses = new ArrayList<>();
            for(UserEntity userEntity: userEntities){
                UserResponse userResponse = modelMapper.map(userEntity, UserResponse.class);
                userResponse.setUserTeamEntities(userEntity.getUserTeams());
                userResponses.add(userResponse);
            }
            return ResponseEntity.ok(userResponses);

        }catch(Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }

}
