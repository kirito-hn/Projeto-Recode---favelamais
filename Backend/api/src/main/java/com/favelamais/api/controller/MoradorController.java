package com.favelamais.api.controller;

import com.favelamais.api.enums.PerfilUsuario;
import com.favelamais.api.model.Morador;
import com.favelamais.api.model.Usuario;
import com.favelamais.api.repository.MoradorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/moradores")
@CrossOrigin(origins = "*")
public class MoradorController {

    @Autowired
    private MoradorRepository moradorRepository;

    // 1. Listar todos os moradores
    @GetMapping
    public List<Morador> listarTodos() {
        return moradorRepository.findAll();
    }

    // 2. Buscar morador por ID do perfil
    @GetMapping("/{id}")
    public ResponseEntity<Morador> buscarPorId(@PathVariable Long id) {
        return moradorRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // 3. Buscar morador pelo ID do Usuário (útil após o login)
    @GetMapping("/usuario/{usuarioId}")
    public ResponseEntity<Morador> buscarPorUsuarioId(@PathVariable Long usuarioId) {
        return moradorRepository.findByUsuarioId(usuarioId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // 4. Atualizar dados do morador (e ajustar perfil PRESTADOR/MORADOR se mudar isAutonomo)
    @PutMapping("/{id}")
    @Transactional
    public ResponseEntity<Morador> atualizar(@PathVariable Long id, @RequestBody Morador dadosAtualizados) {
        return moradorRepository.findById(id)
                .map(morador -> {
                    morador.setNomeCompleto(dadosAtualizados.getNomeCompleto());
                    morador.setDataNascimento(dadosAtualizados.getDataNascimento());
                    morador.setComunidade(dadosAtualizados.getComunidade());
                    morador.setTelefone(dadosAtualizados.getTelefone());
                    morador.setEmailContato(dadosAtualizados.getEmailContato());
                    morador.setExperienciaProfissional(dadosAtualizados.getExperienciaProfissional());
                    morador.setEscolaridade(dadosAtualizados.getEscolaridade());
                    
                    Boolean isAutonomo = Boolean.TRUE.equals(dadosAtualizados.getIsAutonomo());
                    morador.setIsAutonomo(isAutonomo);

                    // Sincroniza o perfil na tabela usuarios caso o morador vire ou deixe de ser autônomo
                    Usuario usuario = morador.getUsuario();
                    if (usuario != null) {
                        usuario.setPerfil(isAutonomo ? PerfilUsuario.PRESTADOR : PerfilUsuario.MORADOR);
                    }

                    Morador salvo = moradorRepository.save(morador);
                    return ResponseEntity.ok(salvo);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // 5. Deletar morador (apaga também o Usuario vinculado pelo CascadeType.ALL)
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        if (!moradorRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        moradorRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}