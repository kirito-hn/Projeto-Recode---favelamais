package com.favelamais.api.controller;

import com.favelamais.api.model.Empresa;
import com.favelamais.api.repository.EmpresaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/empresas")
@CrossOrigin(origins = "*")
public class EmpresaController {

    @Autowired
    private EmpresaRepository empresaRepository;

    // 1. Buscar empresa por ID do perfil
    @GetMapping("/{id}")
    public ResponseEntity<Empresa> buscarPorId(@PathVariable Long id) {
        return empresaRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // 2. Buscar empresa pelo ID do Usuário (útil após o login)
    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<Empresa> buscarPorUsuarioId(@PathVariable Long usuarioId) {
        return empresaRepository.findByUsuarioId(usuarioId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // 3. Atualizar dados cadastrais da empresa
    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<Empresa> atualizar(@PathVariable Long id, @RequestBody Empresa dadosAtualizados) {
        return empresaRepository.findById(id)
                .map(empresa -> {
                    empresa.setNomeFantasia(dadosAtualizados.getNomeFantasia());
                    empresa.setCnpj(dadosAtualizados.getCnpj() != null && !dadosAtualizados.getCnpj().isBlank() ? dadosAtualizados.getCnpj() : null);
                    empresa.setComunidade(dadosAtualizados.getComunidade());
                    empresa.setEndereco(dadosAtualizados.getEndereco());
                    empresa.setTelefone(dadosAtualizados.getTelefone());
                    empresa.setEmailContato(dadosAtualizados.getEmailContato());
                    empresa.setResponsavelNome(dadosAtualizados.getResponsavelNome());

                    Empresa salva = empresaRepository.save(empresa);
                    return ResponseEntity.ok(salva);
                })
                .orElse(ResponseEntity.notFound().build());
    }

  
}