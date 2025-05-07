package com.example.ttcs.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;

import java.util.List;

import static org.springframework.http.HttpMethod.*;

@Configuration
@EnableWebSecurity
public class SecurityConfig{

    @Autowired
    private JwtConfig jwtConfig;

    @Autowired
    private UserDetailsService userDetailsService;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http
                .cors(cors -> cors.configurationSource(request -> {
                    CorsConfiguration config = new CorsConfiguration();
                    // Instead of using allowedOrigins with "*", use allowedOriginPatterns when allowCredentials is true
                    config.setAllowedOriginPatterns(List.of("*"));
                    config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
                    config.setAllowedHeaders(List.of("*"));
                    config.setAllowCredentials(true);
                    return config;
                }))
                .csrf(customizer -> customizer.disable())
                .addFilterBefore(jwtConfig, UsernamePasswordAuthenticationFilter.class)
                .authorizeHttpRequests(request -> request
                        .requestMatchers(GET, "/helloworld").permitAll()
                        .requestMatchers(POST, "/user/login").permitAll()
                                .requestMatchers("/ws/**").permitAll() // Cho phép kết nối WebSocket
//                        .requestMatchers(POST, "/user/create_user").permitAll() // dùng lúc đầu để tạo admin
//                        .requestMatchers(PUT, "user/update_role").permitAll()
                        .requestMatchers(POST, "/user/create_user").hasAnyAuthority("Admin", "Manager")
                        .requestMatchers(PUT, "/user/update_role").hasAnyAuthority("Admin")
                        .requestMatchers(POST, "/user/create_by_excel").hasAnyAuthority("Admin")
                                .requestMatchers(POST, "/team/create_team").hasAnyAuthority("Admin", "Manager")
                                .requestMatchers(PUT, "/team/update_team").hasAnyAuthority("Admin")
                                .requestMatchers(GET, "/team/display/all").permitAll()
                                .requestMatchers(GET, "/team/display/{teamId}").permitAll()
                                .requestMatchers(POST, "/team/add_member_team").permitAll()
                                .requestMatchers(PUT, "/team/kick_member_team").permitAll()
                                .requestMatchers(PUT, "/team/update_role").permitAll()
                        .requestMatchers(GET, "/user/display/info_current_user").permitAll()
                        .requestMatchers(GET, "/user/display/all").permitAll()
                        .requestMatchers(GET, "/user/display/info_by_id/{id}").permitAll()
                        .requestMatchers(PUT, "/user/delete_user/{id}").hasAuthority("Admin")
                        .requestMatchers(PUT, "/user/update_user_by_admin").hasAuthority("Admin")
                        .requestMatchers(PUT, "/user/update_user_current").permitAll()
                        .requestMatchers(PUT, "/user/update_password").permitAll()
                                .requestMatchers(POST, "/task/create").permitAll()
                                .requestMatchers(PUT, "/task/confirm_task").hasAnyAuthority("User")
                                .requestMatchers(PUT, "/task/confirm_completed_task").permitAll()
                                .requestMatchers(GET, "/task/assignor").permitAll()
                                .requestMatchers(GET, "/task/assignee").hasAnyAuthority("User")
                                .requestMatchers(GET, "/task/current_user").permitAll()
                                .requestMatchers(DELETE, "/task/cancel/{taskId}").permitAll()
                                .requestMatchers(POST, "/task/filter").permitAll()
                                .requestMatchers(GET, "task/display/{id}").permitAll()
                        .requestMatchers(GET, "/notification/display").permitAll()
                                .requestMatchers(POST, "/file/upload").permitAll()
                                .requestMatchers(GET, "/chat/history").permitAll()
                        .requestMatchers(GET, "/score/display/score_of_month").permitAll()
//                        .requestMatchers(POST, "/score/calculate").permitAll()
                        .requestMatchers(GET, "score/display/history_calculate_score/{startTime}/{endTime}").permitAll()
                         .requestMatchers(GET, "/score//display/rank_of_last_month").permitAll()

                        .anyRequest().authenticated()
                )
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS));

        return http.build();
    }

    @Bean
    public AuthenticationProvider authenticationProvider(){
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setPasswordEncoder(new BCryptPasswordEncoder(12));
        provider.setUserDetailsService(userDetailsService);
        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration configuration) throws Exception {
        return configuration.getAuthenticationManager();
    }



}
