import { NextRequest, NextResponse } from 'next/server'
import ZAI from 'z-ai-web-dev-sdk'

interface FormData {
  babyGender: string
  familyLastName: string
  parentNames: string
  culturalBackground: string
  nameStyle: string
  nameMeaning: string
  nameLength: string
  startingLetter: string
  familyTraditions: string
  additionalPreferences: string
}

interface NameSuggestion {
  name: string
  meaning: string
  origin: string
  reason: string
}

export async function POST(request: NextRequest) {
  try {
    console.log("API chamada para gerar nomes")
    
    const formData: FormData = await request.json()
    console.log("Dados recebidos na API:", formData)

    // Validar dados obrigatórios
    if (!formData.babyGender || !formData.familyLastName || !formData.parentNames) {
      console.log("Dados obrigatórios faltando")
      return NextResponse.json(
        { error: 'Dados obrigatórios não fornecidos' },
        { status: 400 }
      )
    }

    console.log("Dados válidos, criando prompt...")
    // Criar prompt para o AI com base nas respostas do formulário
    const prompt = createPrompt(formData)
    console.log("Prompt criado:", prompt.substring(0, 200) + "...")

    let suggestions: NameSuggestion[] = []
    
    try {
      console.log("Inicializando ZAI SDK...")
      // Inicializar ZAI SDK com timeout
      const zaiPromise = ZAI.create()
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Timeout ao inicializar ZAI')), 10000)
      })
      
      const zai = await Promise.race([zaiPromise, timeoutPromise]) as any

      console.log("Enviando requisição para IA...")
      // Gerar sugestões de nomes usando AI com timeout
      const completionPromise = zai.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: `Você é um especialista em nomes para bebês com profundo conhecimento de etimologia, significados e tradições culturais. 
            Sua tarefa é gerar sugestões de nomes personalizadas com base nas preferências dos pais.
            Forneça nomes com significados relevantes e explique por que cada nome é uma boa escolha para aquela família específica.
            Responda sempre em português e formate sua resposta como um objeto JSON válido.`
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.8,
        max_tokens: 2000,
      })

      const timeoutCompletionPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Timeout na chamada da IA')), 15000)
      })

      const completion = await Promise.race([completionPromise, timeoutCompletionPromise]) as any

      const responseContent = completion.choices[0]?.message?.content
      console.log("Resposta da IA recebida:", responseContent?.substring(0, 200) + "...")

      if (responseContent) {
        // Tentar parsear a resposta como JSON
        try {
          const parsedResponse = JSON.parse(responseContent)
          suggestions = parsedResponse.suggestions || []
          console.log("Sugestões parseadas do JSON:", suggestions.length)
        } catch (parseError) {
          console.log("Falha ao parsear JSON, tentando extrair do texto...")
          // Se a resposta não for JSON válido, tentar extrair sugestões manualmente
          suggestions = extractSuggestionsFromText(responseContent)
          console.log("Sugestões extraídas do texto:", suggestions.length)
        }
      }
    } catch (aiError) {
      console.error("Erro ao usar IA, usando fallback:", aiError)
    }

    // Garantir que temos pelo menos algumas sugestões
    if (suggestions.length === 0) {
      console.log("Nenhuma sugestão gerada, usando fallback...")
      suggestions = generateFallbackSuggestions(formData)
    }

    console.log("Retornando", suggestions.length, "sugestões")
    return NextResponse.json({
      suggestions: suggestions.slice(0, 8) // Limitar a 8 sugestões
    })

  } catch (error) {
    console.error('Erro completo na API:', error)
    // Em caso de erro, retornar sugestões de fallback
    const fallbackSuggestions = generateFallbackSuggestions({
      babyGender: 'unisex',
      familyLastName: 'Silva',
      parentNames: 'Pais',
      culturalBackground: '',
      nameStyle: '',
      nameMeaning: '',
      nameLength: '',
      startingLetter: '',
      familyTraditions: '',
      additionalPreferences: ''
    })
    
    return NextResponse.json({
      suggestions: fallbackSuggestions.slice(0, 8)
    })
  }
}

function createPrompt(formData: FormData): string {
  const genderText = {
    'masculino': 'menino',
    'feminino': 'menina',
    'unisex': 'bebê (unisex)'
  }[formData.babyGender] || 'bebê'

  const styleText = {
    'classico': 'clássicos e atemporais',
    'moderno': 'modernos e contemporâneos',
    'unico': 'únicos e diferenciados',
    'tradicional': 'tradicionais e familiares',
    'internacional': 'internacionais e fáceis de pronunciar',
    'natureza': 'inspirados na natureza'
  }[formData.nameStyle] || ''

  const lengthText = {
    'curto': 'curtos (1-2 sílabas)',
    'medio': 'médios (3-4 sílabas)',
    'longo': 'longos (5+ sílabas)',
    'indiferente': ''
  }[formData.nameLength] || ''

  let prompt = `Por favor, gere sugestões de nomes para um(a) ${genderText} com sobrenome "${formData.familyLastName}". 
  Os pais são ${formData.parentNames}.`

  if (formData.culturalBackground) {
    prompt += ` Eles têm origem cultural ${formData.culturalBackground}.`
  }

  if (styleText) {
    prompt += ` Eles preferem nomes ${styleText}.`
  }

  if (lengthText) {
    prompt += ` Eles gostariam de nomes ${lengthText}.`
  }

  if (formData.startingLetter) {
    prompt += ` Eles preferem nomes que comecem com a letra "${formData.startingLetter.toUpperCase()}".`
  }

  if (formData.nameMeaning) {
    prompt += ` O nome deve representar: ${formData.nameMeaning}.`
  }

  if (formData.familyTraditions) {
    prompt += ` Tradições familiares: ${formData.familyTraditions}.`
  }

  if (formData.additionalPreferences) {
    prompt += ` Outras preferências: ${formData.additionalPreferences}.`
  }

  prompt += `

Por favor, retorne um objeto JSON com a seguinte estrutura:
{
  "suggestions": [
    {
      "name": "Nome sugerido",
      "meaning": "Significado do nome",
      "origin": "Origem do nome",
      "reason": "Explicação detalhada de por que este nome é uma boa escolha para esta família específica"
    }
  ]
}

Forneça entre 5 a 8 sugestões de nomes variadas e bem justificadas.`

  return prompt
}

function extractSuggestionsFromText(text: string): NameSuggestion[] {
  const suggestions: NameSuggestion[] = []
  
  // Tentar extrair padrões de nomes do texto
  const lines = text.split('\n')
  let currentSuggestion: Partial<NameSuggestion> = {}
  
  for (const line of lines) {
    const trimmedLine = line.trim()
    
    // Procurar por padrões como "Nome: João" ou "1. João"
    const nameMatch = trimmedLine.match(/(?:^|Nome:\s*)([A-Z][a-záéíóúâêîôûãõç]+)(?:\s|$)/)
    if (nameMatch && !currentSuggestion.name) {
      currentSuggestion.name = nameMatch[1]
      continue
    }
    
    // Procurar por significado
    const meaningMatch = trimmedLine.match(/(?:Significado:|significa\s+)([^.]+)/i)
    if (meaningMatch && !currentSuggestion.meaning) {
      currentSuggestion.meaning = meaningMatch[1].trim()
      continue
    }
    
    // Procurar por origem
    const originMatch = trimmedLine.match(/(?:Origem:|de\s+origem\s+)([^.]+)/i)
    if (originMatch && !currentSuggestion.origin) {
      currentSuggestion.origin = originMatch[1].trim()
      continue
    }
    
    // Se temos um nome completo, adiciona às sugestões
    if (currentSuggestion.name && currentSuggestion.meaning) {
      suggestions.push({
        name: currentSuggestion.name,
        meaning: currentSuggestion.meaning,
        origin: currentSuggestion.origin || 'Origem não especificada',
        reason: currentSuggestion.reason || 'Nome selecionado com base nas preferências familiares.'
      } as NameSuggestion)
      currentSuggestion = {}
    }
  }
  
  return suggestions
}

function generateFallbackSuggestions(formData: FormData): NameSuggestion[] {
  const gender = formData.babyGender
  const lastName = formData.familyLastName
  
  const names = {
    masculino: [
      { name: 'João', meaning: 'Deus é gracioso', origin: 'Hebraico' },
      { name: 'Pedro', meaning: 'Rocha', origin: 'Latim' },
      { name: 'Lucas', meaning: 'Luz', origin: 'Grego' },
      { name: 'Gabriel', meaning: 'Mensageiro de Deus', origin: 'Hebraico' },
      { name: 'Matheus', meaning: 'Presente de Deus', origin: 'Hebraico' }
    ],
    feminino: [
      { name: 'Maria', meaning: 'Estrela do mar', origin: 'Hebraico' },
      { name: 'Ana', meaning: 'Cheia de graça', origin: 'Hebraico' },
      { name: 'Julia', meaning: 'Jovem', origin: 'Latim' },
      { name: 'Sofia', meaning: 'Sabedoria', origin: 'Grego' },
      { name: 'Isabela', meaning: 'Deusa da paz', origin: 'Hebraico' }
    ],
    unisex: [
      { name: 'Alex', meaning: 'Protetor', origin: 'Grego' },
      { name: 'Jordan', meaning: 'Descer', origin: 'Hebraico' },
      { name: 'Taylor', meaning: 'Fazedor de roupas', origin: 'Inglês' },
      { name: 'Casey', meaning: 'Bravo', origin: 'Irlandês' },
      { name: 'Riley', meaning: 'Corajoso', origin: 'Irlandês' }
    ]
  }
  
  const selectedNames = names[gender as keyof typeof names] || names.unisex
  
  return selectedNames.map((nameData, index) => ({
    name: nameData.name,
    meaning: nameData.meaning,
    origin: nameData.origin,
    reason: `Este nome combina bem com o sobrenome ${lastName} e reflete os valores familiares mencionados. É uma escolha clássica que carrega um significado positivo.`
  }))
}