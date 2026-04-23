// User Cliente. Página da política de privacidade, com uma visualização interativa dos dados coletados por perfil de usuário.
'use client';

import { useState, useEffect, useMemo } from 'react';
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ResponsiveContainer, PieChart, Pie, Cell, Legend, Tooltip } from 'recharts';

const privacyData = [
    { category: 'Identificação e Cadastro', profiles: ['motorista', 'passageiro', 'anunciante', 'colaborador', 'investidor'], purpose: 'Confirmação de identidade, vínculo contratual e cadastro na plataforma.' },
    { category: 'Contato e Pagamento', profiles: ['motorista', 'anunciante', 'colaborador', 'investidor'], purpose: 'Comunicação essencial e processamento de pagamentos.' },
    { category: 'Geolocalização (Crítico)', profiles: ['motorista', 'passageiro'], purpose: 'Habilitação da mídia embarcada e cálculo de renda/bônus.' },
    { category: 'Dispositivo e Uso', profiles: ['motorista', 'passageiro', 'anunciante', 'colaborador', 'investidor'], purpose: 'Auditoria, prevenção a fraudes e aprimoramento da experiência.' }
];

const userRights = [
    { title: 'Confirmação e Acesso', description: 'Você pode solicitar a confirmação da existência de tratamento e o acesso aos dados que processamos sobre você.' },
    { title: 'Correção', description: 'Você pode solicitar a correção de dados incompletos, inexatos ou desatualizados.' },
    { title: 'Anonimização, Bloqueio ou Eliminação', description: 'Você pode solicitar a anonimização, bloqueio ou eliminação de dados desnecessários, excessivos ou tratados em desconformidade com a LGPD.' },
    { title: 'Portabilidade', description: 'Você pode requisitar a portabilidade dos seus dados a outro fornecedor de serviço, mediante requisição expressa.' },
    { title: 'Eliminação', description: 'Você pode solicitar a eliminação dos dados pessoais tratados com o seu consentimento, a qualquer momento.' },
    { title: 'Revogação do Consentimento', description: 'Você pode revogar o consentimento para o tratamento de dados a qualquer tempo, o que pode impactar sua experiência na plataforma.' }
];

const COLORS = ['#3B82F6', '#EF4444', '#F59E0B', '#10B981', '#8B5CF6'];

export default function PrivacyPolicyPage() {
  const [selectedProfile, setSelectedProfile] = useState('all');

  const filteredData = useMemo(() => {
    if (selectedProfile === 'all') {
      return privacyData;
    }
    return privacyData.filter(d => d.profiles.includes(selectedProfile));
  }, [selectedProfile]);

  const chartData = useMemo(() => {
    return filteredData.map(item => ({ name: item.category, value: 1 }));
  }, [filteredData]);


  return (
    <div className="flex flex-col min-h-screen">
      <SiteHeader />
      <main className="flex-1">
        <section id="overview" className="py-16 sm:py-24 bg-card">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <h1 className="text-4xl sm:text-5xl font-extrabold text-foreground tracking-tight">Sua Privacidade é Nossa Prioridade.</h1>
                <p className="mt-4 max-w-3xl mx-auto text-lg text-muted-foreground">Bem-vindo à Política de Privacidade Interativa da NexoFlow. Criamos esta página para que você entenda de forma clara e simples como cuidamos dos seus dados. Nosso compromisso é com a transparência, segurança e o seu controle sobre suas informações, em total conformidade com a Lei Geral de Proteção de Dados (LGPD).</p>
                <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="p-6 bg-background rounded-lg">
                        <div className="text-primary text-3xl mb-3">👁️</div>
                        <h3 className="text-xl font-bold text-foreground">Transparência Total</h3>
                        <p className="mt-2 text-muted-foreground">Saiba exatamente quais dados coletamos e por quê. Navegue pelas seções abaixo para ver as informações específicas para o seu perfil.</p>
                    </div>
                    <div className="p-6 bg-background rounded-lg">
                        <div className="text-primary text-3xl mb-3">🛡️</div>
                        <h3 className="text-xl font-bold text-foreground">Segurança Robusta</h3>
                        <p className="mt-2 text-muted-foreground">Implementamos medidas de segurança de ponta para proteger suas informações contra qualquer ameaça.</p>
                    </div>
                    <div className="p-6 bg-background rounded-lg">
                        <div className="text-primary text-3xl mb-3">🎛️</div>
                        <h3 className="text-xl font-bold text-foreground">Você no Controle</h3>
                        <p className="mt-2 text-muted-foreground">A LGPD garante seus direitos, e nós os facilitamos. Acesse, corrija ou exclua seus dados de forma simples.</p>
                    </div>
                </div>
            </div>
        </section>

        <section id="your-data" className="py-16 sm:py-24">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <h2 className="text-3xl font-extrabold text-foreground">Quais dados coletamos e por quê?</h2>
                    <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">A coleta de dados na NexoFlow é estritamente necessária para o funcionamento da plataforma. Selecione seu perfil para ver quais informações são relevantes para você e como as utilizamos de forma transparente.</p>
                </div>

                <div className="mt-12 max-w-md mx-auto">
                    <label htmlFor="profileSelector" className="block text-sm font-medium text-foreground mb-1">Selecione seu perfil:</label>
                    <Select onValueChange={setSelectedProfile} defaultValue="all">
                        <SelectTrigger id="profileSelector">
                            <SelectValue placeholder="Selecione um perfil" />
                        </SelectTrigger>
                        <SelectContent>
                           <SelectItem value="all">Todos os Parceiros</SelectItem>
                           <SelectItem value="motorista">Motorista</SelectItem>
                           <SelectItem value="passageiro">Passageiro</SelectItem>
                           <SelectItem value="anunciante">Anunciante / Agência</SelectItem>
                           <SelectItem value="colaborador">Colaborador</SelectItem>
                           <SelectItem value="investidor">Investidor</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                
                <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                    <div className="lg:col-span-2 bg-card p-6 rounded-lg shadow-md">
                        <h3 className="text-xl font-bold text-foreground mb-4">Detalhes da Coleta de Dados</h3>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-border">
                                <thead className="bg-muted/50">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Categoria do Dado</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Finalidade do Tratamento</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-card divide-y divide-border">
                                   {filteredData.length > 0 ? filteredData.map((item, index) => (
                                        <tr key={index}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-foreground">{item.category}</td>
                                            <td className="px-6 py-4 whitespace-normal text-sm text-muted-foreground">{item.purpose}</td>
                                        </tr>
                                    )) : (
                                        <tr><td colSpan={2} className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground text-center">Nenhum dado específico para este perfil.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                     <Card className="p-6">
                         <CardHeader className="p-0 mb-4 text-center">
                            <CardTitle className="text-xl">Categorias de Dados</CardTitle>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div style={{width: '100%', height: 320}}>
                                <ResponsiveContainer>
                                    <PieChart>
                                        <Pie data={chartData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} label>
                                            {chartData.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="mt-16">
                    <h3 className="text-2xl font-bold text-center text-foreground">Como compartilhamos seus dados?</h3>
                    <p className="mt-4 max-w-3xl mx-auto text-center text-muted-foreground">Não vendemos nem alugamos seus dados. O compartilhamento é restrito e seguro, ocorrendo apenas nas seguintes situações:</p>
                    <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="bg-card p-6 rounded-lg shadow">
                            <h4 className="font-bold text-lg">Parceiros de Mídia/Anunciantes</h4>
                            <p className="mt-2 text-muted-foreground">Apenas dados de geolocalização de forma agregada e anonimizada (ex: padrões de tráfego), sem revelar sua identidade.</p>
                        </div>
                        <div className="bg-card p-6 rounded-lg shadow">
                            <h4 className="font-bold text-lg">Prestadores de Serviço</h4>
                            <p className="mt-2 text-muted-foreground">Empresas de nuvem e pagamento que nos ajudam a operar, sob estritos contratos de confidencialidade.</p>
                        </div>
                        <div className="bg-card p-6 rounded-lg shadow">
                            <h4 className="font-bold text-lg">Autoridades Governamentais</h4>
                            <p className="mt-2 text-muted-foreground">Em cumprimento a determinações legais, judiciais ou da Autoridade Nacional de Proteção de Dados (ANPD).</p>
                        </div>
                    </div>
                </div>

            </div>
        </section>

        <section id="security" className="py-16 sm:py-24 bg-card">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <h2 className="text-3xl font-extrabold text-foreground">Nossas Medidas de Segurança</h2>
                    <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">Adotamos as melhores práticas técnicas e administrativas para proteger seus dados contra qualquer tipo de ameaça.</p>
                </div>
                <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    <div className="bg-background p-6 rounded-lg text-center">
                        <span className="text-4xl">🔐</span>
                        <h3 className="mt-4 text-lg font-bold">Criptografia Robusta</h3>
                        <p className="mt-2 text-sm text-muted-foreground">Seus dados são criptografados tanto em trânsito (SSL/TLS) quanto em repouso (AES-256), tornando-os ilegíveis para acessos não autorizados.</p>
                    </div>
                    <div className="bg-background p-6 rounded-lg text-center">
                        <span className="text-4xl">🔑</span>
                        <h3 className="mt-4 text-lg font-bold">Controle de Acesso</h3>
                        <p className="mt-2 text-sm text-muted-foreground">Usamos o princípio do "Mínimo Privilégio" e autenticação de múltiplos fatores (MFA/2FA) para garantir que apenas pessoal autorizado acesse seus dados.</p>
                    </div>
                    <div className="bg-background p-6 rounded-lg text-center">
                        <span className="text-4xl">📝</span>
                        <h3 className="mt-4 text-lg font-bold">Logs de Auditoria</h3>
                        <p className="mt-2 text-sm text-muted-foreground">Registramos todas as ações em nossos sistemas para rastrear e auditar qualquer acesso ou modificação em seus dados.</p>
                    </div>
                    <div className="bg-background p-6 rounded-lg text-center">
                        <span className="text-4xl">🎭</span>
                        <h3 className="mt-4 text-lg font-bold">Pseudonimização</h3>
                        <p className="mt-2 text-sm text-muted-foreground">Convertemos dados de geolocalização em estatísticas (Zonas de Tráfego), dificultando a reidentificação para fins de análise.</p>
                    </div>
                </div>
            </div>
        </section>

        <section id="your-rights" className="py-16 sm:py-24">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center">
                    <h2 className="text-3xl font-extrabold text-foreground">Seus Direitos como Titular de Dados</h2>
                    <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">A LGPD coloca você no controle. Conheça e exerça seus direitos de forma simples e direta. Clique em cada direito para saber mais.</p>
                </div>

                <Accordion type="single" collapsible className="w-full max-w-4xl mx-auto mt-12 space-y-4">
                  {userRights.map((right, index) => (
                    <AccordionItem value={`item-${index}`} key={index} className="bg-card rounded-lg shadow-sm overflow-hidden">
                      <AccordionTrigger className="w-full text-left p-4 flex justify-between items-center font-medium hover:bg-muted/50">
                        {right.title}
                      </AccordionTrigger>
                      <AccordionContent className="p-4 bg-card text-muted-foreground">
                        {right.description}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
                 <div className="mt-12 text-center bg-card p-8 rounded-lg shadow-md max-w-4xl mx-auto">
                    <h3 className="text-xl font-bold">Como Exercer Seus Direitos?</h3>
                    <p className="mt-2 text-muted-foreground">É simples. Para qualquer solicitação relacionada aos seus dados, entre em contato com nosso Encarregado de Proteção de Dados (DPO).</p>
                    <a href="mailto:DPO@nexoflow.com.br" className="mt-4 inline-block bg-primary text-primary-foreground font-bold py-2 px-4 rounded-md hover:bg-primary/90 transition-colors">Contatar o DPO: DPO@nexoflow.com.br</a>
                </div>
            </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
