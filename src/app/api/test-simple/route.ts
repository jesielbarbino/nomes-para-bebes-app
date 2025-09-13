import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    console.log("API de teste simples chamada")
    
    const formData = await request.json()
    console.log("Dados recebidos:", formData)

    // Retornar sugestões simples sem usar IA
    const suggestions = [
      {
        name: "João",
        meaning: "Deus é gracioso",
        origin: "Hebraico",
        reason: "Este é um nome clássico que combina bem com o sobrenome da família e tem um significado positivo."
      },
      {
        name: "Maria",
        meaning: "Estrela do mar",
        origin: "Hebraico",
        reason: "Nome tradicional e elegante que carrega um significado bonito e atemporal."
      },
      {
        name: "Pedro",
        meaning: "Rocha",
        origin: "Latim",
        reason: "Nome forte e sólido que representa estabilidade e confiança."
      }
    ]

    console.log("Retornando sugestões simples")
    return NextResponse.json({
      suggestions: suggestions
    })

  } catch (error) {
    console.error('Erro na API de teste:', error)
    return NextResponse.json(
      { error: 'Erro interno ao processar a solicitação' },
      { status: 500 }
    )
  }
}