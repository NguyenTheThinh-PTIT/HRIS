package com.example.ttcs.service;

import com.example.ttcs.model.DTO.UpdatePasswordDTO;
import com.example.ttcs.model.DTO.UpdateRoleTeamDTO;
import com.example.ttcs.model.Request.AdduserTeamRequest;
import com.example.ttcs.model.Request.KickUserTeamRequest;
import com.example.ttcs.model.Request.TeamCreateRequest;
import com.example.ttcs.model.Request.TeamUpdateRequest;
import com.example.ttcs.model.Response.TeamResponse;
import com.example.ttcs.model.Response.UserResponse;
import com.example.ttcs.model.Response.UserTeamResponse;
import com.example.ttcs.model.entity.TeamEntity;
import com.example.ttcs.model.entity.UserEntity;
import com.example.ttcs.model.entity.UserTeamEntity;
import com.example.ttcs.repo.TeamRepo;
import com.example.ttcs.repo.UserRepo;
import com.example.ttcs.repo.UserTeamRepo;
import com.example.ttcs.service.securityService.InfoCurrentUserService;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.awt.*;
import java.lang.reflect.Field;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class TeamService {

    @Autowired
    private TeamRepo teamRepo;

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private UserTeamRepo userTeamRepo;

    @Autowired
    private InfoCurrentUserService infoCurrentUserService;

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


    public ResponseEntity<?> displayUserTeamByTeamId(Long teamId){
        try{
            List<UserTeamEntity> userTeamEntities = userTeamRepo.findAllByTeam_Id(teamId);
            if(userTeamEntities == null || userTeamEntities.isEmpty()){
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body("team không tồn tại hoặc chưa có ai trong team!");
            }

            List<UserTeamResponse> userTeamResponses = new ArrayList<>();
            for(UserTeamEntity userTeamEntity: userTeamEntities){
                UserTeamResponse userTeamResponse = modelMapper.map(userTeamEntity, UserTeamResponse.class);
                UserResponse userResponse = modelMapper.map(userTeamEntity.getUser(), UserResponse.class);
                userTeamResponse.setUser(userResponse);
                userTeamResponses.add(userTeamResponse);
            }

            return ResponseEntity.ok(userTeamResponses);

        }catch (Exception e){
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
            // không dùng modalmapper ở đây vì sẽ bị lỗi không kết nối được với bảng userTeam
            TeamEntity teamEntity = teamRepo.findOneById(teamUpdateRequest.getId());
            Field[] fields = teamUpdateRequest.getClass().getDeclaredFields();
            for(Field field: fields){
                field.setAccessible(true); // Truy cập cả private field
                if (!field.getName().equals("id")) {
                    Object value = field.get(teamUpdateRequest);
                    if (value != null) {
                        try {
                            Field entityField = TeamEntity.class.getDeclaredField(field.getName());
                            entityField.setAccessible(true);
                            entityField.set(teamEntity, value);
                        } catch (NoSuchFieldException e) {
                            // bỏ qua nếu UserEntity không có field đó
                        }
                    }
                }
            }
            if(teamEntity.getStatus().equals("Delete")){ // nếu team dừng hoạt động thì những member trong team cũng dừng hoạt động luôn
                List<UserTeamEntity> userTeamEntities = new ArrayList<>();
                for(UserTeamEntity userTeamEntity: teamEntity.getUserTeamEntities()){
                    userTeamEntity.setStatus("Leave");
                    userTeamEntities.add(userTeamEntity);
                }
                teamEntity.getUserTeamEntities().clear();
                teamEntity.getUserTeamEntities().addAll(userTeamEntities);
            }

            teamRepo.save(teamEntity);

            return ResponseEntity.ok("successful!");

        }catch(Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


    public ResponseEntity<?> addUserTeam(AdduserTeamRequest adduserTeamRequest){
        try{
            // lấy ra danh sách role để kiểm tra, nếu là Admin hay Manager thì bỏ qua:
            List<String> roles = infoCurrentUserService.getCurrentUserRoles();
            if(!roles.contains("Admin") && !roles.contains("Manager")){ // role là User
                // nếu là User thì phải là leader trong team
                UserEntity userEntity = userRepo.findByUsername(infoCurrentUserService.getCurrentUsername());
                List<UserTeamEntity> userTeamEntities = userEntity.getUserTeamEntities();
                Optional<UserTeamEntity> optionalUserTeam = userTeamEntities.stream()
                        .filter(ute -> ute.getTeam().getId() == adduserTeamRequest.getTeamId())
                        .findFirst();
                if(optionalUserTeam.isPresent()){ // khác null => tìm thấy
                    if(!optionalUserTeam.get().getRoleTeam().equals("Leader")){
                        ResponseEntity.status(HttpStatus.FORBIDDEN)
                                .body("bạn không phải admin hay leader của team!");
                    }
                }else{
                    return ResponseEntity.status(HttpStatus.NOT_FOUND)
                            .body("bạn không phải admin và cũng không thuộc team này!");
                }
            }

            // người dùng có quyền thì mới xuống được đây
            UserTeamEntity userTeamEntity = new UserTeamEntity();
            UserEntity userEntity = userRepo.findOneById(adduserTeamRequest.getUserId());
            TeamEntity teamEntity = teamRepo.findOneById(adduserTeamRequest.getTeamId());
            if(userEntity == null || teamEntity == null){
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body("người dùng hoặc team không tồn tại!");
            }

            // check người dùng đã ở trong nhóm hay chưa
            List<UserTeamEntity> userTeamEntities = userEntity.getUserTeamEntities();
            Optional<UserTeamEntity> optionalUserTeam = userTeamEntities.stream()
                    .filter(ute -> ute.getTeam().getId() == adduserTeamRequest.getTeamId())
                    .findFirst();
            if(optionalUserTeam.isPresent()){ // khác null => tìm thấy
                if(optionalUserTeam.get().getStatus().equals("Active")){
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body("người dùng này đã ở trong team!");
                }
                else if(teamEntity.getStatus().equals("Active")){ // team chưa bị ngưng hoạt động (Delete)
                    // nếu người dùng từng ở trong team nhưng rời team và giờ quay lại
                    optionalUserTeam.get().setStatus("Active");
                    userRepo.save(userEntity);
                    return ResponseEntity.ok("successful!");
                }
                else{
                    return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body("team này đã ngưng hoạt động!");
                }
            }

            userTeamEntity.setUser(userEntity);
            userTeamEntity.setTeam(teamEntity);
            userTeamEntity.setJobDetail(adduserTeamRequest.getJobDetail());
            userTeamEntity.setStartDate(adduserTeamRequest.getStartDate());
            userTeamEntity.setRoleTeam(adduserTeamRequest.getRole());

            userEntity.getUserTeamEntities().add(userTeamEntity);
            userRepo.save(userEntity);

            return ResponseEntity.ok("successful!");

        }catch(Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


    public ResponseEntity<?> kickUserTeam(KickUserTeamRequest kickUserTeamRequest){
        try{
            // lấy ra danh sách role để kiểm tra, nếu là Admin hay Manager thì bỏ qua:
            List<String> roles = infoCurrentUserService.getCurrentUserRoles();
            if(!roles.contains("Admin") && !roles.contains("Manager")){ // role là User
                // nếu là User thì phải là leader trong team
                UserEntity userEntity = userRepo.findByUsername(infoCurrentUserService.getCurrentUsername());
                List<UserTeamEntity> userTeamEntities = userEntity.getUserTeamEntities();
                Optional<UserTeamEntity> optionalUserTeam = userTeamEntities.stream()
                        .filter(ute -> ute.getTeam().getId() == kickUserTeamRequest.getTeamId())
                        .findFirst();
                if(optionalUserTeam.isPresent()){ // khác null => tìm thấy
                    if(!optionalUserTeam.get().getRoleTeam().equals("Leader")){
                        ResponseEntity.status(HttpStatus.FORBIDDEN)
                                .body("bạn không phải admin hay leader của team!");
                    }
                }else{
                    return ResponseEntity.status(HttpStatus.NOT_FOUND)
                            .body("bạn không phải admin và cũng không thuộc team này!");
                }
            }

            // nếu là Admin, Manager, Leader thì mới xuống được đây.
            UserEntity userEntity = userRepo.findOneById(kickUserTeamRequest.getUserId());
            if(userEntity == null){
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body("người dùng này không tồn tại!");
            }
            List<UserTeamEntity> userTeamEntities = userEntity.getUserTeamEntities();
            Optional<UserTeamEntity> optionalUserTeam = userTeamEntities.stream()
                    .filter(ute -> ute.getTeam().getId() == kickUserTeamRequest.getTeamId())
                    .findFirst();
            if(!optionalUserTeam.isPresent()){
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body("người dùng này không có trong team!");
            }

            userTeamEntities.remove(optionalUserTeam.get());
            optionalUserTeam.get().setStatus("Leave"); // nếu người dùng đã bị kick hoặc team đã ngưng hoạt động thì status vẫn là Leave.
            userTeamEntities.add(optionalUserTeam.get());
            userRepo.save(userEntity);

            return ResponseEntity.ok("successful!");

        }catch (Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


    public ResponseEntity<?> updateRole(UpdateRoleTeamDTO updateRoleTeamDTO){
        try{
            // lấy ra danh sách role để kiểm tra, nếu là Admin hay Manager thì bỏ qua:
            List<String> roles = infoCurrentUserService.getCurrentUserRoles();

            String power = "Admin"; // mặc định là admin.
            if(!roles.contains("Admin") && !roles.contains("Manager")){ // role là User
                // nếu là User thì phải là leader trong team
                UserEntity userEntity = userRepo.findByUsername(infoCurrentUserService.getCurrentUsername());
                List<UserTeamEntity> userTeamEntities = userEntity.getUserTeamEntities();
                Optional<UserTeamEntity> optionalUserTeam = userTeamEntities.stream()
                        .filter(ute -> ute.getTeam().getId() == updateRoleTeamDTO.getTeamId())
                        .findFirst();
                if(optionalUserTeam.isPresent()){ // khác null => tìm thấy
                    power = optionalUserTeam.get().getRoleTeam();
                    if(!power.equals("Leader")){
                        ResponseEntity.status(HttpStatus.FORBIDDEN)
                                .body("bạn không phải admin hay leader của team!");
                    }
                }else{
                    return ResponseEntity.status(HttpStatus.NOT_FOUND)
                            .body("bạn không phải admin và cũng không thuộc team này!");
                }
            }

            if(updateRoleTeamDTO.getRoleUpdate().equals("Leader") && !power.equals("Admin")){
                return ResponseEntity.status(HttpStatus.FORBIDDEN)
                        .body("chỉ có admin và manager mới có quyền nâng role lên leader");
            }
            UserEntity userEntity = userRepo.findOneById(updateRoleTeamDTO.getUserId());
            TeamEntity teamEntity = teamRepo.findOneById(updateRoleTeamDTO.getTeamId());
            if(userEntity == null || teamEntity == null){
                return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                        .body("người dùng hoặc team không tồn tại!");
            }

            UserTeamEntity userTeamEntity = userTeamRepo.findOneByUserAndTeam(userEntity, teamEntity);
            if(userTeamEntity == null){
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("người dùng này không có trong team này!");
            }
            userTeamEntity.setRoleTeam(updateRoleTeamDTO.getRoleUpdate());
            userTeamRepo.save(userTeamEntity);

            return ResponseEntity.ok("successfull!");

        }catch (Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


}
