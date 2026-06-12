package com.avenirbegal.repository;

import com.avenirbegal.entity.ConfigCotisation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ConfigCotisationRepository extends JpaRepository<ConfigCotisation, Long> {
    Optional<ConfigCotisation> findTopByOrderByDateModificationDesc();
}
