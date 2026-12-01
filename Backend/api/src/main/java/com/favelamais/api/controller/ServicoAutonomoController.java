
package com.favelamais.api.controller;

import com.favelamais.api.enums.PerfilUsuario;
import com.favelamais.api.model.Morador;
import com.favelamais.api.model.ServicoAutonomo;
import com.favelamais.api.repository.MoradorRepository;
import com.favelamais.api.repository.ServicoAutonomoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/servicos")
@CrossOrigin(origins = "*")
public class ServicoAutonomoController {

    @Autowired
    private ServicoAutonomoRepository servicoRepository;

    @Autowired
    private MoradorRepository moradorRepository;

    // 1. Listar todos os serviços (Vitrine pública)
    @GetMapping
    public List<ServicoAutonomo> listarTodos() {
        return servicoRepository.findAll();
    }

    // 2. Buscar serviço por ID
    @GetMapping("/{id}")
    public ResponseEntity<ServicoAutonomo> buscarPorId(@PathVariable Long id) {
        return servicoRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // 3. Listar serviços de um morador específico (Painel "Meus Serviços")
    @GetMapping("/morador/{moradorId}")
    public List<ServicoAutonomo> listarPorMorador(@PathVariable Long moradorId) {
        return servicoRepository.findByMoradorId(moradorId);
    }

    // 4. Criar novo serviço autônomo vinculado a um morador
    @PostMapping("/morador/{moradorId}")
    @Transactional
    public ResponseEntity<?> criar(@PathVariable Long moradorId, @RequestBody ServicoAutonomo servico) {
        Morador morador = moradorRepository.findById(moradorId).orElse(null);
        if (morador == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Morador não encontrado.");
        }

        // Garante que o morador seja marcado como autônomo/prestador ao publicar um serviço
        if (!Boolean.TRUE.equals(morador.getIsAutonomo())) {
            morador.setIsAutonomo(true);
            if (morador.getUsuario() != null) {
                morador.getUsuario().setPerfil(PerfilUsuario.PRESTADOR);
            }
            moradorRepository.save(morador);
        }

        servico.setMorador(morador);
        if (servico.getAtivo() == null) {
            servico.setAtivo(true);
        }

        ServicoAutonomo salvo = servicoRepository.save(servico);
        return ResponseEntity.status(HttpStatus.CREATED).body(salvo);
    }

    // 5. Atualizar serviço existente (incluindo pausar/ativar via campo 'ativo')
    @PutMapping("/{id}")
    public ResponseEntity<ServicoAutonomo> atualizar(@PathVariable Long id, @RequestBody ServicoAutonomo dadosAtualizados) {
        return servicoRepository.findById(id)
                .map(servico -> {
                    servico.setTituloServico(dadosAtualizados.getTituloServico());
                    servico.setCategoria(dadosAtualizados.getCategoria());
                    servico.setDescricaoServico(dadosAtualizados.getDescricaoServico());
                    servico.setPrecoBase(dadosAtualizados.getPrecoBase());
                    servico.setDisponibilidade(dadosAtualizados.getDisponibilidade());
                    if (dadosAtualizados.getAtivo() != null) {
                        servico.setAtivo(dadosAtualizados.getAtivo());
                    }
                    return ResponseEntity.ok(servicoRepository.save(servico));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // 6. Deletar serviço
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        if (!servicoRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        servicoRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}