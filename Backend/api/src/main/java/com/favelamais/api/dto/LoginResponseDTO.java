package com.favelamais.api.dto;

import com.favelamais.api.enums.PerfilUsuario;


public record LoginResponseDTO(
    Long usuarioId,
    Long perfilId, // ID do Morador ou da Empresa (null se for ADMIN)
    String nome,
    String email,
    PerfilUsuario perfil
) {}