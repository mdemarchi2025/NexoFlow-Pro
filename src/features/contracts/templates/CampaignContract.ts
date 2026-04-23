// src/features/contracts/templates/CampaignContract.ts

export const generateContractText = (data: {
  corporateName: string;
  cnpj: string;
  repName: string;
  repCpf: string;
  campaignType: string;
  totalValue: number;
  duration: number;
}) => {
  return `
    INSTRUMENTO PARTICULAR DE PRESTAÇÃO DE SERVIÇOS DE PUBLICIDADE DIGITAL - NEXOFLOW PRO
    
    CONTRATADA: NEXOFLOW TECNOLOGIA LTDA (ou a entidade gestora municipal)
    CONTRATANTE: ${data.corporateName}, inscrita no CNPJ sob o nº ${data.cnpj}, 
    neste ato representada por ${data.repName}, portador do CPF nº ${data.repCpf}.

    OBJETO DO CONTRATO:
    A CONTRATADA prestará serviços de veiculação de mídia digital no aplicativo NEXOFLOW, 
    conforme as especificações abaixo:
    - Formato: ${data.campaignType}
    - Prazo de Veiculação: ${data.duration} dias
    - Valor Total do Investimento: R$ ${data.totalValue.toFixed(2)}

    CLÁUSULAS DE RESPONSABILIDADE:
    1. A CONTRATANTE declara ser a única responsável pelo conteúdo da mídia enviada.
    2. A veiculação está condicionada à aprovação técnica do Administrador.
    3. Este contrato possui validade jurídica plena, amparado pela assinatura digital 
       via ICP-Brasil (Portal GOV.BR).

    Jacareí, ${new Date().toLocaleDateString('pt-BR')}
  `;
};