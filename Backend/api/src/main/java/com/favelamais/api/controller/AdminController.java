package com.favelamais.api.controller;

import com.favelamais.api.model.Empresa;
import com.favelamais.api.model.ServicoAutonomo;
import com.favelamais.api.model.Usuario;
import com.favelamais.api.model.Vaga;
import com.favelamais.api.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    @Autowired private UsuarioRepository usuarioRepository;
    @Autowired private EmpresaRepository empresaRepository;
    @Autowired private MoradorRepository moradorRepository;
    @Autowired private VagaRepository vagaRepository;
    @Autowired private ServicoAutonomoRepository servicoRepository;

    // 1. Métricas gerais para o Dashboard do Administrador
    @GetMapping("/resumo")
    public ResponseEntity<Map<String, Long>> obterResumo() {
        Map<String, Long> resumo = new LinkedHashMap<>();
        resumo.put("totalUsuarios", usuarioRepository.count());
        resumo.put("totalEmpresas", empresaRepository.count());
        resumo.put("totalMoradores", moradorRepository.count());
        resumo.put("totalVagas", vagaRepository.count());
        resumo.put("totalServicos", servicoRepository.count());
        return ResponseEntity.ok(resumo);
    }

    // 2. Listar todos os usuários cadastrados
    @GetMapping("/usuarios")
    public List<Usuario> listarUsuarios() {
        return usuarioRepository.findAll();
    }

    // 3. Ativar ou Bloquear um usuário
    @PatchMapping("/usuarios/{id}/status")
    public ResponseEntity<Usuario> alternarStatusUsuario(@PathVariable Long id) {
        return usuarioRepository.findById(id)
                .map(usuario -> {
                    boolean statusAtual = Boolean.TRUE.equals(usuario.getAtivo());
                    usuario.setAtivo(!statusAtual);
                    return ResponseEntity.ok(usuarioRepository.save(usuario));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // 4. Excluir usuário e todos os seus vínculos (Empresa/Vagas ou Morador/Serviços)
    @DeleteMapping("/usuarios/{id}")
    @Transactional
    public ResponseEntity<Void> deletarUsuario(@PathVariable Long id) {
        if (!usuarioRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        empresaRepository.findByUsuarioId(id).ifPresent(empresa -> {
            vagaRepository.deleteAll(vagaRepository.findByEmpresaId(empresa.getId()));
            empresaRepository.delete(empresa);
        });

        moradorRepository.findByUsuarioId(id).ifPresent(morador -> {
            servicoRepository.deleteAll(servicoRepository.findByMoradorId(morador.getId()));
            moradorRepository.delete(morador);
        });

        if (usuarioRepository.existsById(id)) {
            usuarioRepository.deleteById(id);
        }

        return ResponseEntity.noContent().build();
    }

    // 5. Listar todas as empresas (Exclusivo Admin)
    @GetMapping("/empresas")
    public List<Empresa> listarEmpresas() {
        return empresaRepository.findAll();
    }

    // 6. Excluir empresa (Exclusivo Admin)
    @DeleteMapping("/empresas/{id}")
    @Transactional
    public ResponseEntity<Void> deletarEmpresa(@PathVariable Long id) {
        if (!empresaRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        vagaRepository.deleteAll(vagaRepository.findByEmpresaId(id));
        empresaRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // 7. Encerrar uma vaga por moderação
    @PatchMapping("/vagas/{id}/encerrar")
    public ResponseEntity<Vaga> encerrarVaga(@PathVariable Long id) {
        return vagaRepository.findById(id)
                .map(vaga -> {
                    vaga.setStatusVaga("ENCERRADA");
                    return ResponseEntity.ok(vagaRepository.save(vaga));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // 8. Excluir vaga definitivamente
    @DeleteMapping("/vagas/{id}")
    public ResponseEntity<Void> deletarVaga(@PathVariable Long id) {
        if (!vagaRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        vagaRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // 9. Ativar ou Pausar um serviço autônomo por moderação
    @PatchMapping("/servicos/{id}/status")
    public ResponseEntity<ServicoAutonomo> alternarStatusServico(@PathVariable Long id) {
        return servicoRepository.findById(id)
                .map(servico -> {
                    boolean ativoAtual = Boolean.TRUE.equals(servico.getAtivo());
                    servico.setAtivo(!ativoAtual);
                    return ResponseEntity.ok(servicoRepository.save(servico));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // 10. Excluir serviço autônomo definitivamente
    @DeleteMapping("/servicos/{id}")
    public ResponseEntity<Void> deletarServico(@PathVariable Long id) {
        if (!servicoRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        servicoRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}