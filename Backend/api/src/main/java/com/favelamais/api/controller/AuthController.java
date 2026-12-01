package com.favelamais.api.controller;

import com.favelamais.api.dto.CadastroEmpresaDTO;
import com.favelamais.api.dto.CadastroMoradorDTO;
import com.favelamais.api.dto.LoginRequestDTO;
import com.favelamais.api.dto.LoginResponseDTO;
import com.favelamais.api.enums.PerfilUsuario;
import com.favelamais.api.model.Empresa;
import com.favelamais.api.model.Morador;
import com.favelamais.api.model.Usuario;
import com.favelamais.api.repository.EmpresaRepository;
import com.favelamais.api.repository.MoradorRepository;
import com.favelamais.api.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private MoradorRepository moradorRepository;

    @Autowired
    private EmpresaRepository empresaRepository;

    // 1. Cadastro de Morador (Candidato ou Prestador de Serviço)
    @PostMapping("/cadastro/morador")
    @Transactional
    public ResponseEntity<?> cadastrarMorador(@RequestBody CadastroMoradorDTO dto) {
        if (usuarioRepository.existsByEmail(dto.email())) {
            return ResponseEntity.badRequest().body("E-mail já cadastrado.");
        }

        boolean isAutonomo = Boolean.TRUE.equals(dto.isAutonomo());

        Usuario usuario = new Usuario();
        usuario.setEmail(dto.email());
        usuario.setSenha(dto.senha());
        usuario.setPerfil(isAutonomo ? PerfilUsuario.PRESTADOR : PerfilUsuario.MORADOR);
        usuario.setAtivo(true);

        Morador morador = new Morador();
        morador.setUsuario(usuario);
        morador.setNomeCompleto(dto.nomeCompleto());
        morador.setDataNascimento(dto.dataNascimento());
        morador.setComunidade(dto.comunidade());
        morador.setTelefone(dto.telefone());
        morador.setEmailContato(dto.emailContato() != null && !dto.emailContato().isBlank() ? dto.emailContato() : dto.email());
        morador.setExperienciaProfissional(dto.experienciaProfissional());
        morador.setEscolaridade(dto.escolaridade());
        morador.setIsAutonomo(isAutonomo);

        Morador salvo = moradorRepository.save(morador);
        return ResponseEntity.status(HttpStatus.CREATED).body(salvo);
    }

    // 2. Cadastro de Empresa
    @PostMapping("/cadastro/empresa")
    @Transactional
    public ResponseEntity<?> cadastrarEmpresa(@RequestBody CadastroEmpresaDTO dto) {
        if (usuarioRepository.existsByEmail(dto.email())) {
            return ResponseEntity.badRequest().body("E-mail já cadastrado.");
        }

        Usuario usuario = new Usuario();
        usuario.setEmail(dto.email());
        usuario.setSenha(dto.senha());
        usuario.setPerfil(PerfilUsuario.EMPRESA);
        usuario.setAtivo(true);

        Empresa empresa = new Empresa();
        empresa.setUsuario(usuario);
        empresa.setNomeFantasia(dto.nomeFantasia());
        empresa.setCnpj(dto.cnpj() != null && !dto.cnpj().isBlank() ? dto.cnpj() : null);
        empresa.setComunidade(dto.comunidade());
        empresa.setEndereco(dto.endereco());
        empresa.setTelefone(dto.telefone());
        empresa.setEmailContato(dto.emailContato() != null && !dto.emailContato().isBlank() ? dto.emailContato() : dto.email());
        empresa.setResponsavelNome(dto.responsavelNome());

        Empresa salva = empresaRepository.save(empresa);
        return ResponseEntity.status(HttpStatus.CREATED).body(salva);
    }

    // 3. Login unificado (Admin, Morador, Prestador e Empresa)
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequestDTO dto) {
        Usuario usuario = usuarioRepository.findByEmail(dto.email()).orElse(null);

        if (usuario == null || !usuario.getSenha().equals(dto.senha())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("E-mail ou senha inválidos.");
        }

        if (!Boolean.TRUE.equals(usuario.getAtivo())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body("Usuário desativado. Entre em contato com a administração.");
        }

        Long perfilId = null;
        String nome = "Administrador";

        if (usuario.getPerfil() == PerfilUsuario.EMPRESA) {
            Empresa emp = empresaRepository.findByUsuarioId(usuario.getId()).orElse(null);
            if (emp != null) {
                perfilId = emp.getId();
                nome = emp.getNomeFantasia();
            }
        } else if (usuario.getPerfil() == PerfilUsuario.MORADOR || usuario.getPerfil() == PerfilUsuario.PRESTADOR) {
            Morador mor = moradorRepository.findByUsuarioId(usuario.getId()).orElse(null);
            if (mor != null) {
                perfilId = mor.getId();
                nome = mor.getNomeCompleto();
            }
        }

        LoginResponseDTO response = new LoginResponseDTO(
                usuario.getId(),
                perfilId,
                nome,
                usuario.getEmail(),
                usuario.getPerfil()
        );

        return ResponseEntity.ok(response);
    }

    @Autowired(required = false)
    private org.springframework.mail.javamail.JavaMailSender mailSender;

    // Guarda temporariamente: E-mail -> Código de 6 dígitos
    private final java.util.Map<String, String> codigosRecuperacao = new java.util.concurrent.ConcurrentHashMap<>();

    // 4. Solicitar código de recuperação por e-mail
    @PostMapping("/esqueci-senha")
    public ResponseEntity<?> solicitarRecuperacao(@RequestBody java.util.Map<String, String> payload) {
        String email = payload.get("email");
        Usuario usuario = usuarioRepository.findByEmail(email).orElse(null);

        if (usuario == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("E-mail não encontrado no sistema.");
        }

        if (mailSender == null) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body("Serviço de e-mail não configurado.");
        }

        // Gera um código numérico aleatório de 6 dígitos
        String codigo = String.format("%06d", new java.util.Random().nextInt(999999));
        codigosRecuperacao.put(email, codigo);

        try {
            org.springframework.mail.SimpleMailMessage mensagem = new org.springframework.mail.SimpleMailMessage();
            mensagem.setTo(email);
            mensagem.setSubject("Favela Mais+ | Código de Recuperação de Senha");
            mensagem.setText("Olá!\n\n"
                    + "Recebemos uma solicitação para redefinir sua senha no Favela Mais+.\n"
                    + "Seu código de verificação é: " + codigo + "\n\n"
                    + "Se você não solicitou essa alteração, ignore este e-mail.");
            mailSender.send(mensagem);

            return ResponseEntity.ok("Código de verificação enviado para " + email + "!");
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("Erro ao enviar e-mail: " + e.getMessage());
        }
    }

    // 5. Validar código e salvar a nova senha
  
    @PostMapping("/redefinir-senha")
    @Transactional
        
    public ResponseEntity<?> redefinirSenha(@RequestBody java.util.Map<String, String> payload) {
        String email = payload.get("email");
        String codigo = payload.get("codigo");
        String novaSenha = payload.get("novaSenha");

        String codigoSalvo = codigosRecuperacao.get(email);

        if (codigoSalvo == null || !codigoSalvo.equals(codigo)) {
            return ResponseEntity.badRequest().body("Código inválido ou expirado.");
        }

        Usuario usuario = usuarioRepository.findByEmail(email).orElse(null);
        if (usuario == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Usuário não encontrado.");
        }

        usuario.setSenha(novaSenha);
        usuarioRepository.save(usuario);

        // Remove o código usado para não ser reutilizado
        codigosRecuperacao.remove(email);

        return ResponseEntity.ok("Senha redefinida com sucesso!");
    }






}