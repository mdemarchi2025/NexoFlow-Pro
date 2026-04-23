/**
 * CAMINHO: src/features/admin/services/rules-engine.service.ts
 * FINALIDADE: O Executor central do Motor de Regras (BRE).
 * LÓGICA: Lê as condições dinâmicas e executa ações sem código fixo.
 */

import { db } from "@/firebase/config";
import { collection, query, where, getDocs, doc, updateDoc } from "firebase/firestore";

export const RulesEngine = {
  /**
   * Avalia um objeto contra as regras de negócio ativas no sistema.
   * @param targetId O ID do documento a ser alterado (ex: userId)
   * @param data Os dados atuais para comparação
   * @param context O gatilho (ex: 'user_registration')
   */
  async process(targetId: string, data: any, context: string) {
    try {
      // 1. Busca as regras ativas para este contexto (ex: Registro de Usuário)
      const rulesRef = collection(db, "business_rules");
      const q = query(
        rulesRef, 
        where("status", "==", "active"), 
        where("trigger", "==", context)
      );

      const querySnapshot = await getDocs(q);

      // Se não houver regras definidas pelo Admin, o fluxo segue o padrão do ProfileService
      if (querySnapshot.empty) return;

      for (const ruleDoc of querySnapshot.docs) {
        const rule = ruleDoc.data();

        // 2. Avaliação de Condições Dinâmicas (O "IF" do seu diagrama)
        // Verifica se TODAS as condições da regra são atendidas pelos dados do usuário
        const isMatch = rule.conditions.every((cond: any) => {
          const valueToCompare = data[cond.field];
          
          switch (cond.operator) {
            case '==': return valueToCompare === cond.value;
            case '!=': return valueToCompare !== cond.value;
            case '>':  return valueToCompare > cond.value;
            case '<':  return valueToCompare < cond.value;
            default:   return false;
          }
        });

        // 3. Execução de Ações (O "THEN" do seu diagrama)
        if (isMatch) {
          for (const action of rule.actions) {
            if (action.type === 'update_status') {
              await updateDoc(doc(db, "users", targetId), {
                profileStatus: action.value // ex: 'approved' ou 'active'
              });
            }
            // Expansível para: 'send_notification', 'give_bonus', etc.
          }
        }
      }
    } catch (error) {
      console.error("RulesEngine Execution Error:", error);
    }
  }
};