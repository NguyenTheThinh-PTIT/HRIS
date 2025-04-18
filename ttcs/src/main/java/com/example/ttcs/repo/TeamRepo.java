package com.example.ttcs.repo;

import com.example.ttcs.model.entity.TeamEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TeamRepo extends JpaRepository<TeamEntity, Long> {

    TeamEntity findOneById(Long id);

}
