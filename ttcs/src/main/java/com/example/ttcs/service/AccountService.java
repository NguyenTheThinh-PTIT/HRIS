package com.example.ttcs.service;

import com.example.ttcs.model.DTO.AddUserTeamDTO;
import com.example.ttcs.model.DTO.LoginDTO;
import com.example.ttcs.model.DTO.UpdatePasswordDTO;
import com.example.ttcs.model.DTO.UpdateRoleDTO;
import com.example.ttcs.model.Request.UserCreateRequest;
import com.example.ttcs.model.entity.TeamEntity;
import com.example.ttcs.model.entity.UserEntity;
import com.example.ttcs.model.entity.UserTeamEntity;
import com.example.ttcs.repo.TeamRepo;
import com.example.ttcs.repo.UserRepo;
import com.example.ttcs.service.securityService.InfoCurrentUserService;
import com.example.ttcs.service.securityService.JwtService;
import org.apache.catalina.User;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Service
public class AccountService {

    @Autowired
    private UserRepo userRepo;

    @Autowired
    private TeamRepo teamRepo;

    @Autowired
    private InfoCurrentUserService infoCurrentUserService;

    @Autowired
    private AuthenticationManager authentication;

    @Autowired
    private JwtService jwtService;

    @Autowired
    private ModelMapper modelMapper;

    @Autowired
    private MinioService minioService;

    @Autowired
    private EmailService emailService;

    private BCryptPasswordEncoder bCryptPasswordEncoder = new BCryptPasswordEncoder(12);


    public UserEntity handleCreateUser(UserCreateRequest userCreateRequest){
        // thông tin người dùng
        UserEntity userEntity = modelMapper.map(userCreateRequest, UserEntity.class);
        userEntity.setUsername(userEntity.getEmail());
        userEntity.setPassword(bCryptPasswordEncoder.encode(userEntity.getNumberPhone() + "@123"));
        userEntity.setRoles(List.of("User"));

        // thông tin công việc
        List<UserTeamEntity> userTeamEntities = new ArrayList<>();
        if(userCreateRequest.getListUserTeamDTO() != null && !userCreateRequest.getListUserTeamDTO().isEmpty()){
            for(AddUserTeamDTO userTeamDTO: userCreateRequest.getListUserTeamDTO()){
                UserTeamEntity userTeamEntity = modelMapper.map(userTeamDTO, UserTeamEntity.class);
                userTeamEntity.setId(null); // vì modelMapper trong class có mối quan hệ phức tạp (chứa nhiều manytoone) thì sẽ có trường hợp tự sinh ra id, do modelmapper không biết gì về vòng đời Entity
                userTeamEntity.setUser(userEntity);

                TeamEntity team = teamRepo.findOneById(userTeamDTO.getTeamId());
                if (team == null) {
                    System.out.println("team không tồn tại");
                    break;
                }
                userTeamEntity.setTeam(team); // không cần save team ở đây nữa, vì đã có cascade và hibernate

                userTeamEntities.add(userTeamEntity);
            }
        }
        userEntity.setUserTeamEntities(userTeamEntities);

        return userEntity;
    }


    public ResponseEntity<?> createUser(UserCreateRequest userCreateRequest, MultipartFile avatar){
        try{
            UserEntity userEntity = handleCreateUser(userCreateRequest);
            if(avatar != null){
                String avatarUrl = minioService.uploadFile(avatar,  "avatar/" + userCreateRequest.getEmail());
                userEntity.setAvatarUrl(avatarUrl);
            }
            else{
                userEntity.setAvatarUrl("http://localhost:9000/ttcs/avatar/default-avatar.jpg");
            }

            userRepo.save(userEntity);

            // HTML nội dung email
            String html = "<h2>Thông báo từ phòng nhân sự TYP</h2>" +
                    "<p>Tài khoản TYP của bạn: " + userEntity.getUsername() + "</p>" +
                    "<p>Mật khẩu: " + userEntity.getNumberPhone() + "@123</p>";

            emailService.sendHtmlEmailWithAttachment(
                    userEntity.getEmail(),
                    "Thông báo tài khoản TYP",
                    html,
                    null
            );

            return ResponseEntity.ok("successful!");

        }catch(Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }

    }


    public ResponseEntity<?> login(LoginDTO loginDTO){
        try{
            // kiểm tra xem người này đã bị xóa hay chưa (is_delete = 1)
            UserEntity userEntity = userRepo.findByUsername(loginDTO.getUsername());
            if(userEntity.getIsDelete() == 1L){
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("bạn đã bị xóa khỏi hệ thống!");
            }

            // Xác thực tài khoản và mật khẩu
            Authentication auth = authentication.authenticate(
                    new UsernamePasswordAuthenticationToken(loginDTO.getUsername(), loginDTO.getPassword())
            );

            // Nếu xác thực thành công, tạo JWT
            if (auth.isAuthenticated()) {
                String token = jwtService.generateToken(loginDTO.getUsername());
                return ResponseEntity.ok(Map.of("token", token)); // Trả về token dưới dạng JSON
            }

            // Trường hợp này gần như không bao giờ xảy ra
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Authentication failed"));

        }catch (BadCredentialsException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Invalid username or password"));
        } catch (DisabledException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("error", "Account is disabled"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of("error", "Internal server error"));
        }
    }


    public ResponseEntity<?> updateRole(UpdateRoleDTO updateRoleDTO){
        try{
            // lấy user
            UserEntity userEntity = userRepo.findOneById(updateRoleDTO.getUserId());

            if(updateRoleDTO.getRoles().isEmpty()){ // tự đông là "User nếu trong list rỗng
                updateRoleDTO.getRoles().add("User");
            }
            userEntity.setRoles(updateRoleDTO.getRoles());
            userRepo.save(userEntity);
            return ResponseEntity.ok("successful!");

        }catch(Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


    public ResponseEntity<?> updatePassword(UpdatePasswordDTO updatePasswordDTO){
        try{
            // lấy ra người dùng hiện tại
            UserEntity userEntity = userRepo.findByUsername(infoCurrentUserService.getCurrentUsername());

            // check oldpassword và mật khẩu cũ trong db
            if(!bCryptPasswordEncoder.matches(updatePasswordDTO.getOldPassword(), userEntity.getPassword())){
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("Mật khẩu cũ không đúng!");
            }
            if(!updatePasswordDTO.getNewPassword1().equals(updatePasswordDTO.getNewPassword2())){
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body("2 mật khẩu mới không trùng khớp với nhau!");
            }
            userEntity.setPassword(bCryptPasswordEncoder.encode(updatePasswordDTO.getNewPassword1()));

            userRepo.save(userEntity);
            return ResponseEntity.ok("successfull!");

        }catch(Exception e){
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(e.getMessage());
        }
    }


}
