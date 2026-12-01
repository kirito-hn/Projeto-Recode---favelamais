package com.favelamais.api.repository;

import com.favelamais.api.model.Morador;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface MoradorRepository extends JpaRepository<Morador, Long> {
    Optional<Morador> findByUsuarioId(Long usuarioId);
}

