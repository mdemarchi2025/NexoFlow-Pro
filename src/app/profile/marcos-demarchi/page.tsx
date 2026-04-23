'use client';

import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/app/site-footer";
import Image from "next/image";
import Link from "next/link";
import { 
    Home, 
    CheckCircle, 
    RadioTower, 
    Presentation, 
    School, 
    Mail, 
    Phone, 
    Linkedin, 
    MapPin,
    Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";


const contactFormSchema = z.object({
  name: z.string().min(2, "O nome é obrigatório."),
  email: z.string().email("E-mail inválido."),
  message: z.string().min(10, "A mensagem precisa ter pelo menos 10 caracteres."),
});

type ContactFormValues = z.infer<typeof contactFormSchema>;


export default function MarcosDemarchiProfilePage() {
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();
    const form = useForm<ContactFormValues>({
        resolver: zodResolver(contactFormSchema),
        defaultValues: {
          name: "",
          email: "",
          message: "",
        },
    });

    function onSubmit(values: ContactFormValues) {
        setIsLoading(true);
        const mailtoLink = `mailto:marcosdemarchi2012@gmail.com?subject=${encodeURIComponent(
          `Contato de ${values.name} via Portfólio`
        )}&body=${encodeURIComponent(
          `Nome: ${values.name}\nEmail: ${values.email}\n\nMensagem:\n${values.message}`
        )}`;
        window.location.href = mailtoLink;
        toast({
          title: "Abrindo seu cliente de e-mail...",
          description: "Sua mensagem para Marcos Demarchi está pronta para ser enviada.",
        });
        form.reset();
        setIsLoading(false);
    }


    return (
        <>
            <style jsx>{`
                .hero-gradient {
                    background: linear-gradient(135deg, #1e3a8a 0%, #1e40af 100%);
                }
                .card-hover:hover {
                    transform: translateY(-5px);
                    transition: all 0.3s ease;
                }
                .profile-img {
                    object-fit: cover;
                    object-position: center top;
                }
            `}</style>
            <div className="bg-gray-50 text-gray-800">
                <SiteHeader />

                {/* Secção Hero */}
                <section id="inicio" className="hero-gradient pt-32 pb-20 text-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center">
                        <div className="md:w-2/3">
                            <h1 className="text-4xl md:text-6xl font-extrabold mb-4 leading-tight">
                                Transformando Pessoas e <br />Desenvolvendo Tecnologia.
                            </h1>
                            <p className="text-xl text-blue-100 mb-8 max-w-2xl">
                                Especialista em Gestão Estratégica de Pessoas, Facilitador de Treinamentos e Graduando em Engenharia de Software. Focado em ambientes colaborativos e soluções eficientes.
                            </p>
                            <div className="flex space-x-4">
                                <Button asChild size="lg" className="bg-white text-blue-900 px-8 py-3 rounded-full font-bold hover:bg-gray-100 transition shadow-lg">
                                    <Link href="#contacto">Trabalhe Comigo</Link>
                                </Button>
                                <Button asChild variant="outline" size="lg" className="border-2 border-white/50 px-8 py-3 rounded-full font-bold hover:bg-white/10 transition text-white">
                                    <Link href="#sobre">Saber Mais</Link>
                                </Button>
                            </div>
                        </div>
                        <div className="md:w-1/3 mt-12 md:mt-0 flex justify-center">
                            <div className="relative">
                                <div className="absolute -inset-4 bg-blue-400/30 rounded-full blur-2xl"></div>
                                <Image 
                                    src="https://i.postimg.cc/MTzw39r2/Imagem-Marcos-Demarchi-Modelado-por-Gemini.png" 
                                    alt="Marcos Tadeu Demarchi" 
                                    width={288} 
                                    height={320} 
                                    className="relative rounded-2xl profile-img border-4 border-white/20 shadow-2xl"
                                />
                            </div>
                        </div>
                    </div>
                </section>

                {/* Estatísticas Rápidas */}
                <div className="max-w-5xl mx-auto -mt-10 grid grid-cols-2 md:grid-cols-4 gap-4 px-4 relative z-10">
                    <div className="bg-white p-6 rounded-xl shadow-md text-center">
                        <div className="text-3xl font-bold text-blue-900">12+</div>
                        <div className="text-sm text-gray-500">Anos de Experiência</div>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-md text-center">
                        <div className="text-3xl font-bold text-blue-900">5+</div>
                        <div className="text-sm text-gray-500">Pós-Graduações</div>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-md text-center">
                        <div className="text-3xl font-bold text-blue-900">Openmid</div>
                        <div className="text-sm text-gray-500">NexoFlow Platform</div>
                    </div>
                    <div className="bg-white p-6 rounded-xl shadow-md text-center">
                        <div className="text-3xl font-bold text-blue-900">Software</div>
                        <div className="text-sm text-gray-500">Engenharia em Foco</div>
                    </div>
                </div>

                {/* Secção Sobre */}
                <section id="sobre" className="py-24">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid md:grid-cols-2 gap-16 items-center">
                            <div>
                                <span className="text-blue-600 font-bold tracking-widest uppercase text-sm">Perfil Profissional</span>
                                <h2 className="text-3xl font-bold mt-2 mb-6 text-gray-900">A Ponte entre o Potencial Humano e a Inovação Digital.</h2>
                                <p className="text-lg text-gray-600 mb-6">
                                    Com uma carreira sólida na área de educação corporativa e gestão pública, uni a minha paixão pelo desenvolvimento humano à robustez da <strong>Engenharia de Software</strong>.
                                </p>
                                <p className="text-lg text-gray-600 mb-8">
                                    Atuo como facilitador de competências comportamentais (soft skills) e mediador de conflitos, enquanto aplico lógica e tecnologia para otimizar processos administrativos e organizacionais.
                                </p>
                                <ul className="space-y-4">
                                    <li className="flex items-center space-x-3">
                                        <CheckCircle className="text-green-500" />
                                        <span className="font-medium">Comunicação clara e motivadora</span>
                                    </li>
                                    <li className="flex items-center space-x-3">
                                        <CheckCircle className="text-green-500" />
                                        <span className="font-medium">Liderança humanizada</span>
                                    </li>
                                    <li className="flex items-center space-x-3">
                                        <CheckCircle className="text-green-500" />
                                        <span className="font-medium">Gestão de conflitos e mediação</span>
                                    </li>
                                </ul>
                            </div>
                            <div className="bg-blue-900 p-8 rounded-3xl text-white">
                                <h3 className="text-2xl font-bold mb-6">Expertise Técnica</h3>
                                <div className="space-y-6">
                                    <div>
                                        <div className="flex justify-between mb-2">
                                            <span>Treinamento Corporativo</span>
                                            <span>100%</span>
                                        </div>
                                        <div className="w-full bg-blue-800 rounded-full h-2">
                                            <div className="bg-blue-400 h-2 rounded-full" style={{ width: '100%' }}></div>
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex justify-between mb-2">
                                            <span>Gestão de Pessoas (RH)</span>
                                            <span>95%</span>
                                        </div>
                                        <div className="w-full bg-blue-800 rounded-full h-2">
                                            <div className="bg-blue-400 h-2 rounded-full" style={{ width: '95%' }}></div>
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex justify-between mb-2">
                                            <span>Plataformas de Mídia (Nexoflow)</span>
                                            <span>35%</span>
                                        </div>
                                        <div className="w-full bg-blue-800 rounded-full h-2">
                                            <div className="bg-blue-400 h-2 rounded-full" style={{ width: '35%' }}></div>
                                        </div>
                                    </div>
                                    <div>
                                        <div className="flex justify-between mb-2">
                                            <span>Análise de Dados (Power BI)</span>
                                            <span>45%</span>
                                        </div>
                                        <div className="w-full bg-blue-800 rounded-full h-2">
                                            <div className="bg-blue-400 h-2 rounded-full" style={{ width: '45%' }}></div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Experiência / Serviços */}
                <section id="experiencia" className="py-24 bg-gray-100">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                        <h2 className="text-3xl font-bold mb-12">Experiência e Projetos Tech</h2>
                        <div className="grid md:grid-cols-3 gap-8">
                            <div className="bg-white p-8 rounded-2xl shadow-sm card-hover border-b-4 border-blue-900">
                                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6 text-blue-900 text-2xl">
                                    <RadioTower />
                                </div>
                                <h3 className="text-xl font-bold mb-4">Openmid_Connect</h3>
                                <p className="text-gray-700 font-semibold mb-2">NexoFlow Platform</p>
                                <p className="text-gray-600 text-sm italic mb-4">Plataforma de Mídia Embarcada</p>
                                <p className="text-gray-600 text-sm">Desenvolvimento e integração de soluções tecnológicas para sistemas de mídia dinâmica em ambientes de transporte e mobilidade pública.</p>
                            </div>
                            
                            <div className="bg-white p-8 rounded-2xl shadow-sm card-hover border-b-4 border-blue-900">
                                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6 text-blue-900 text-2xl">
                                    <Presentation />
                                </div>
                                <h3 className="text-xl font-bold mb-4">Treinamentos</h3>
                                <p className="text-gray-600 text-sm">Instrutor independente desde 2012. Especialista em atendimento ao público, gestão de conflitos e desenvolvimento humano organizacional.</p>
                            </div>
                            
                            <div className="bg-white p-8 rounded-2xl shadow-sm card-hover border-b-4 border-blue-900">
                                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6 text-blue-900 text-2xl">
                                    <School />
                                </div>
                                <h3 className="text-xl font-bold mb-4">Ensino Superior</h3>
                                <p className="text-gray-600 text-sm">Ex-professor universitário em disciplinas de RH, Gestão de Pessoas e Empreendedorismo (Módulo/Cruzeiro do Sul).</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Formação Académica */}
                <section id="formacao" className="py-24">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <h2 className="text-3xl font-bold mb-12 text-center text-gray-900">Percurso Académico</h2>
                        <div className="grid md:grid-cols-2 gap-6">
                            <div className="bg-white p-6 rounded-xl border-l-4 border-blue-600 shadow-sm">
                                <h4 className="text-lg font-bold">Engenharia de Software (Bacharelado)</h4>
                                <p className="text-blue-600">Estácio de Sá (Em andamento)</p>
                            </div>
                            <div className="bg-white p-6 rounded-xl border-l-4 border-gray-400 shadow-sm">
                                <h4 className="text-lg font-bold">Gestão Estratégica de Pessoas (Pós)</h4>
                                <p className="text-gray-500">Centro Universitário Módulo (2011)</p>
                            </div>
                            <div className="bg-white p-6 rounded-xl border-l-4 border-gray-400 shadow-sm">
                                <h4 className="text-lg font-bold">Neuropsicopedagogia Clínica (Pós)</h4>
                                <p className="text-gray-500">UNIFIA (2015)</p>
                            </div>
                            <div className="bg-white p-6 rounded-xl border-l-4 border-gray-400 shadow-sm">
                                <h4 className="text-lg font-bold">Gestão Pública (Graduação)</h4>
                                <p className="text-gray-500">Centro Universitário Módulo (2009)</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Secção de Contacto */}
                <section id="contacto" className="py-24 bg-blue-900 text-white">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                        <h2 className="text-3xl font-bold mb-8">Vamos conversar?</h2>
                        <p className="text-xl text-blue-100 mb-12">Disponível para novos desafios, palestras e consultoria em treinamento corporativo.</p>
                        
                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
                            <div className="p-6 bg-white/10 rounded-2xl">
                                <Mail className="text-3xl mb-4 mx-auto" />
                                <p className="font-bold">marcosdemarchi2012@gmail.com</p>
                            </div>
                            <div className="p-6 bg-white/10 rounded-2xl">
                                <Phone className="text-3xl mb-4 mx-auto" />
                                <p className="font-bold">(12) 98122-5550</p>
                            </div>
                            <div className="p-6 bg-white/10 rounded-2xl">
                                <Linkedin className="text-3xl mb-4 mx-auto" />
                                <a href="https://www.linkedin.com/in/marcos-demarchi-18a33023/" target="_blank" rel="noopener noreferrer" className="font-bold hover:underline block">LinkedIn</a>
                            </div>
                            <div className="p-6 bg-white/10 rounded-2xl">
                                <MapPin className="text-3xl mb-4 mx-auto" />
                                <p className="font-bold">Jacareí - SP</p>
                            </div>
                        </div>

                        <Form {...form}>
                            <form onSubmit={form.handleSubmit(onSubmit)} className="max-w-2xl mx-auto bg-white p-8 rounded-3xl text-gray-800 shadow-2xl space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormField
                                        control={form.control}
                                        name="name"
                                        render={({ field }) => (
                                        <FormItem>
                                            <FormControl><Input placeholder="Nome" {...field} className="p-4 bg-gray-100 rounded-lg border-gray-300" /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                        )}
                                    />
                                    <FormField
                                        control={form.control}
                                        name="email"
                                        render={({ field }) => (
                                        <FormItem>
                                            <FormControl><Input type="email" placeholder="E-mail" {...field} className="p-4 bg-gray-100 rounded-lg border-gray-300" /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                        )}
                                    />
                                </div>
                                <FormField
                                    control={form.control}
                                    name="message"
                                    render={({ field }) => (
                                    <FormItem>
                                        <FormControl><Textarea placeholder="Como posso ajudar?" rows={4} {...field} className="p-4 bg-gray-100 rounded-lg border-gray-300" /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                    )}
                                />
                                <Button type="submit" disabled={isLoading} className="w-full bg-blue-900 text-white font-bold py-4 rounded-lg hover:bg-blue-800 transition shadow-lg uppercase tracking-wider h-auto text-base">
                                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : 'Enviar Contato'}
                                </Button>
                            </form>
                        </Form>

                    </div>
                </section>
                
                <SiteFooter />
            </div>
        </>
    );
}
