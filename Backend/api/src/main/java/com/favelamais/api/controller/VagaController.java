package com.favelamais.api.controller;

import com.favelamais.api.model.Empresa;
import com.favelamais.api.model.Morador;
import com.favelamais.api.model.Vaga;
import com.favelamais.api.repository.EmpresaRepository;
import com.favelamais.api.repository.MoradorRepository;
import com.favelamais.api.repository.VagaRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/vagas")
@CrossOrigin(origins = "*")
public class VagaController {

    @Autowired
    private VagaRepository vagaRepository;

    @Autowired
    private EmpresaRepository empresaRepository;

    @Autowired
    private MoradorRepository moradorRepository;

    @Autowired(required = false)
    private JavaMailSender mailSender;

    // 1. Listar todas as vagas (Mural público)
    @GetMapping
    public List<Vaga> listarTodas() {
        return vagaRepository.findAll();
    }

    // 2. Buscar vaga por ID
    @GetMapping("/{id}")
    public ResponseEntity<Vaga> buscarPorId(@PathVariable Long id) {
        return vagaRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // 3. Listar vagas de uma empresa específica (Painel da Empresa)
    @GetMapping("/empresa/{empresaId}")
    public List<Vaga> listarPorEmpresa(@PathVariable Long empresaId) {
        return vagaRepository.findByEmpresaId(empresaId);
    }

    // 4. Criar nova vaga vinculada a uma empresa
    @PostMapping("/empresa/{empresaId}")
    public ResponseEntity<?> criar(@PathVariable Long empresaId, @RequestBody Vaga vaga) {
        Empresa empresa = empresaRepository.findById(empresaId).orElse(null);
        if (empresa == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Empresa não encontrada.");
        }

        vaga.setEmpresa(empresa);
        if (vaga.getStatusVaga() == null || vaga.getStatusVaga().isBlank()) {
            vaga.setStatusVaga("ABERTA");
        }
        if (vaga.getTipoContrato() == null || vaga.getTipoContrato().isBlank()) {
            vaga.setTipoContrato("CLT");
        }

        Vaga salva = vagaRepository.save(vaga);
        return ResponseEntity.status(HttpStatus.CREATED).body(salva);
    }

    // 5. Atualizar vaga existente
    @PutMapping("/{id}")
    public ResponseEntity<Vaga> atualizar(@PathVariable Long id, @RequestBody Vaga dadosAtualizados) {
        return vagaRepository.findById(id)
                .map(vaga -> {
                    vaga.setTitulo(dadosAtualizados.getTitulo());
                    vaga.setDescricao(dadosAtualizados.getDescricao());
                    vaga.setRequisitos(dadosAtualizados.getRequisitos());
                    vaga.setSalario(dadosAtualizados.getSalario());
                    vaga.setTipoContrato(dadosAtualizados.getTipoContrato());
                    if (dadosAtualizados.getStatusVaga() != null) {
                        vaga.setStatusVaga(dadosAtualizados.getStatusVaga());
                    }
                    return ResponseEntity.ok(vagaRepository.save(vaga));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // 6. Deletar vaga
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        if (!vagaRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        vagaRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // 7. Enviar currículo do candidato por e-mail automatizado para a empresa
    @PostMapping("/{vagaId}/enviar-curriculo")
    public ResponseEntity<?> enviarCurriculoPorEmail(
            @PathVariable Long vagaId,
            @RequestBody Map<String, Long> payload) {

        Vaga vaga = vagaRepository.findById(vagaId).orElse(null);
        if (vaga == null || vaga.getEmpresa() == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Vaga ou empresa não encontrada.");
        }

        String emailDestino = vaga.getEmpresa().getEmailContato();
        if (emailDestino == null || emailDestino.isBlank()) {
            return ResponseEntity.badRequest().body("A empresa não possui e-mail de contato cadastrado.");
        }

        Long moradorId = payload.get("moradorId");
        String assunto;
        String corpoEmail;

        if (moradorId != null) {
            Morador candidato = moradorRepository.findById(moradorId).orElse(null);
            if (candidato == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Currículo do morador não encontrado.");
            }

            assunto = "Favela Mais+ | Currículo para a vaga: " + vaga.getTitulo() + " - " + candidato.getNomeCompleto();
            corpoEmail = "Olá, " + vaga.getEmpresa().getResponsavelNome() + "!\n\n"
                    + "Você recebeu um novo currículo através da plataforma Favela Mais+ para a vaga de *" + vaga.getTitulo() + "*.\n\n"
                    + "=== DADOS DO CANDIDATO ===\n"
                    + "Nome: " + candidato.getNomeCompleto() + "\n"
                    + "Comunidade: " + candidato.getComunidade() + "\n"
                    + "Telefone / WhatsApp: " + candidato.getTelefone() + "\n"
                    + "E-mail: " + candidato.getEmailContato() + "\n"
                    + "Escolaridade: " + candidato.getEscolaridade() + "\n\n"
                    + "=== EXPERIÊNCIA PROFISSIONAL E HABILIDADES ===\n"
                    + candidato.getExperienciaProfissional() + "\n\n"
                    + "--------------------------\n"
                    + "Enviado automaticamente pelo sistema Favela Mais+.";
        } else {
            assunto = "Favela Mais+ | Envio de Currículo (Admin) - Vaga: " + vaga.getTitulo();
            corpoEmail = "Olá, " + vaga.getEmpresa().getResponsavelNome() + "!\n\n"
                    + "Este é um envio de currículo realizado pela administração do Favela Mais+ referente à vaga: " + vaga.getTitulo() + ".";
        }

        if (mailSender == null) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                    .body("Serviço de e-mail (SMTP) ainda não configurado no servidor.");
        }

        try {
            SimpleMailMessage mensagem = new SimpleMailMessage();
            mensagem.setTo(emailDestino);
            mensagem.setSubject(assunto);
            mensagem.setText(corpoEmail);
            mailSender.send(mensagem);

            return ResponseEntity.ok("Currículo enviado com sucesso para " + emailDestino + "!");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Erro ao disparar e-mail: " + e.getMessage());
        }
    }
}