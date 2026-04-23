// User Provedor. Define as interfaces e tipos de dados para os perfis de usuário, garantindo consistência e segurança de tipos em toda a aplicação.

// Definindo todos os tipos de usuário possíveis
export type UserType = 
    | 'passenger'
    | 'agency'
    | 'advertiser'
    | 'investor'
    | 'driver'
    | 'candidato'
    | 'collaborator'
    | 'admin';

// Definindo todos os status de perfil
export type ProfileStatus = 
    | 'active'
    | 'pending_completion' // Usado após o primeiro signup (dados incompletos)
    | 'pending_approval'   // Usado quando o usuário submete documentos para revisão
    | 'em_analise'         // Status intermediário de análise
    | 'rejected'           // Cadastro foi rejeitado
    | 'suspended';

// Mapeamento de endereço para reutilização
export interface UserAddress {
    street?: string;
    number?: string;
    complement?: string;
    neighborhood?: string;
    city?: string;
    state?: string;
    zip?: string;
}

// Mapeamento de veículo para reutilização
export interface UserVehicle {
    brand?: string;
    model?: string;
    year?: string;
    plate?: string;
}

/**
 * Interface Unificada para o Perfil do Usuário.
 * Todas as propriedades específicas de cada tipo de perfil são opcionais
 * para permitir uma única estrutura flexível.
 */
export interface UserProfile {
    id: string;
    email: string;
    userType: UserType;
    firstName: string;
    lastName: string;
    profileStatus: ProfileStatus;
    createdAt: string; // ISO String
    updatedAt?: string; // ISO String

    // Campos comuns mas opcionais
    phoneNumber?: string;
    photoURL?: string;
    maritalStatus?: string;
    address?: UserAddress;
    
    // Consentimento
    consent?: Record<string, any>;

    // Campos de Gamificação e Indicação
    referralCode?: string;
    referredBy?: string;
    referralCredited?: boolean;
    referralsCount?: number;
    totalPoints?: number;
    
    // Campos de Monetização e Planos
    currentPlanoId?: string;
    accumulatedHours?: number;

    // Campos de Admin/Segurança
    isAdmin?: boolean;

    // --- CAMPOS ESPECÍFICOS (OPCIONAIS) ---

    // Campos de Motorista
    cnh?: string;
    cnhDate?: string;
    cnhType?: string;
    cpf?: string;
    rg?: string;
    vehicle?: UserVehicle;
    faceScanUrl?: string;
    
    // Campos de Anunciante/Agência/Investidor/Candidato
    companyName?: string;
    cnpj?: string;
    companyWebsite?: string;
    linkedinUrl?: string;
    documents?: Record<string, any>;
}


// Definindo o tipo para o evento de auditoria de indicação
export interface ReferralEvent {
    passengerUid: string;
    driverUid: string;
    creditStatus: 'PENDING' | 'CREDITED' | 'IGNORED' | 'FAILED';
    verificationDate?: string;
    createdAt: string;
}
