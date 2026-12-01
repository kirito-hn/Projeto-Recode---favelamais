package com.favelamais.api.dto;

import java.time.LocalDate;

public record CadastroMoradorDTO(
    String email,
    String senha,
    String nomeCompleto,
    LocalDate dataNascimento,
    String comunidade,
    String telefone,
    String emailContato,
    String experienciaProfissional,
    String escolaridade,
    Boolean isAutonomo
) {}