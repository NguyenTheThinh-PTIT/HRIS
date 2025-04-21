package com.example.ttcs.repo;

import com.example.ttcs.model.entity.TeamEntity;
import com.example.ttcs.model.entity.UserEntity;
import com.example.ttcs.model.entity.UserTeamEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UserTeamRepo extends JpaRepository<UserTeamEntity, Long> {

    UserTeamEntity findOneByUserAndTeam(UserEntity user, TeamEntity team);

}
