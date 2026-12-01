package com.favelamais.api.repository;

import com.favelamais.api.model.ServicoAutonomo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ServicoAutonomoRepository extends JpaRepository<ServicoAutonomo, Long> {
    List<ServicoAutonomo> findByMoradorId(Long moradorId);
}