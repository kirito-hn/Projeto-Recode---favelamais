package com.favelamais.api.dto;

public record CadastroEmpresaDTO(
	    String email,
	    String senha,
	    String nomeFantasia,
	    String cnpj,
	    String comunidade,
	    String endereco,
	    String telefone,
	    String emailContato,
	    String responsavelNome
	) {}