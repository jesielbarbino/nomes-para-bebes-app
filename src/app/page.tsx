"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { Loader2, Baby, Heart, Sparkles } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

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

export default function Home() {
  const [currentStep, setCurrentStep] = useState(0)
  const [formData, setFormData] = useState<FormData>({
    babyGender: "",
    familyLastName: "",
    parentNames: "",
    culturalBackground: "",
    nameStyle: "",
    nameMeaning: "",
    nameLength: "",
    startingLetter: "",
    familyTraditions: "",
    additionalPreferences: "",
  })
  const [suggestions, setSuggestions] = useState<NameSuggestion[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const steps = [
    "Informações Básicas",
    "Estilo e Significado",
    "Preferências Adicionais",
    "Resultados"
  ]

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const generateNames = async () => {
    setIsLoading(true)
    console.log("Iniciando geração de nomes...")
    console.log("FormData:", formData)
    
    try {
      // Voltando para a API original
      const response = await fetch('/api/generate-names', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      console.log("Response status:", response.status)
      
      if (!response.ok) {
        const errorText = await response.text()
        console.error("Erro na resposta:", errorText)
        throw new Error('Erro ao gerar nomes')
      }

      const data = await response.json()
      console.log("Dados recebidos:", data)
      setSuggestions(data.suggestions)
      setCurrentStep(3)
    } catch (error) {
      console.error("Erro completo:", error)
      toast({
        title: "Erro",
        description: "Não foi possível gerar as sugestões de nomes. Tente novamente.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const nextStep = () => {
    if (currentStep < 2) {
      setCurrentStep(currentStep + 1)
    } else {
      generateNames()
    }
  }

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const isStepComplete = (step: number) => {
    switch (step) {
      case 0:
        return formData.babyGender && formData.familyLastName && formData.parentNames
      case 1:
        return formData.nameStyle && formData.nameMeaning
      case 2:
        return true
      default:
        return false
    }
  }

  const resetForm = () => {
    setCurrentStep(0)
    setFormData({
      babyGender: "",
      familyLastName: "",
      parentNames: "",
      culturalBackground: "",
      nameStyle: "",
      nameMeaning: "",
      nameLength: "",
      startingLetter: "",
      familyTraditions: "",
      additionalPreferences: "",
    })
    setSuggestions([])
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Baby className="h-8 w-8 text-pink-500" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
              Nome Perfeito
            </h1>
            <Heart className="h-8 w-8 text-pink-500" />
          </div>
          <p className="text-lg text-muted-foreground">
            Encontre o nome ideal para seu bebê com base em suas preferências e valores familiares
          </p>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl">{steps[currentStep]}</CardTitle>
              <Badge variant="outline">{currentStep + 1} de {steps.length}</Badge>
            </div>
            <Progress value={((currentStep + 1) / steps.length) * 100} className="w-full" />
          </CardHeader>
          <CardContent>
            {currentStep === 0 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="babyGender">Sexo do bebê</Label>
                  <RadioGroup
                    value={formData.babyGender}
                    onValueChange={(value) => handleInputChange("babyGender", value)}
                    className="flex flex-col space-y-1"
                  >
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="masculino" id="masculino" />
                      <Label htmlFor="masculino">Masculino</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="feminino" id="feminino" />
                      <Label htmlFor="feminino">Feminino</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="unisex" id="unisex" />
                      <Label htmlFor="unisex">Unisex</Label>
                    </div>
                  </RadioGroup>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="familyLastName">Sobrenome da família</Label>
                  <Input
                    id="familyLastName"
                    placeholder="Ex: Silva, Oliveira, Santos..."
                    value={formData.familyLastName}
                    onChange={(e) => handleInputChange("familyLastName", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="parentNames">Nomes dos pais</Label>
                  <Input
                    id="parentNames"
                    placeholder="Ex: Ana e Carlos"
                    value={formData.parentNames}
                    onChange={(e) => handleInputChange("parentNames", e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="culturalBackground">Origem cultural/étnica (opcional)</Label>
                  <Select value={formData.culturalBackground} onValueChange={(value) => handleInputChange("culturalBackground", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a origem cultural" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="brasileira">Brasileira</SelectItem>
                      <SelectItem value="portuguesa">Portuguesa</SelectItem>
                      <SelectItem value="italiana">Italiana</SelectItem>
                      <SelectItem value="espanhola">Espanhola</SelectItem>
                      <SelectItem value="inglesa">Inglesa</SelectItem>
                      <SelectItem value="francesa">Francesa</SelectItem>
                      <SelectItem value="alemã">Alemã</SelectItem>
                      <SelectItem value="japonesa">Japonesa</SelectItem>
                      <SelectItem value="outra">Outra</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {currentStep === 1 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="nameStyle">Estilo do nome</Label>
                  <Select value={formData.nameStyle} onValueChange={(value) => handleInputChange("nameStyle", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o estilo preferido" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="classico">Clássico</SelectItem>
                      <SelectItem value="moderno">Moderno</SelectItem>
                      <SelectItem value="unico">Único/Diferente</SelectItem>
                      <SelectItem value="tradicional">Tradicional</SelectItem>
                      <SelectItem value="internacional">Internacional</SelectItem>
                      <SelectItem value="natureza">Inspirado na natureza</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="nameMeaning">O que o nome deve representar?</Label>
                  <Textarea
                    id="nameMeaning"
                    placeholder="Ex: Força, sabedoria, paz, beleza, coragem..."
                    value={formData.nameMeaning}
                    onChange={(e) => handleInputChange("nameMeaning", e.target.value)}
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="nameLength">Comprimento do nome</Label>
                    <Select value={formData.nameLength} onValueChange={(value) => handleInputChange("nameLength", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Comprimento" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="curto">Curto (1-2 sílabas)</SelectItem>
                        <SelectItem value="medio">Médio (3-4 sílabas)</SelectItem>
                        <SelectItem value="longo">Longo (5+ sílabas)</SelectItem>
                        <SelectItem value="indiferente">Indiferente</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="startingLetter">Letra inicial (opcional)</Label>
                    <Input
                      id="startingLetter"
                      placeholder="Ex: A, M, S..."
                      value={formData.startingLetter}
                      onChange={(e) => handleInputChange("startingLetter", e.target.value)}
                      maxLength={1}
                    />
                  </div>
                </div>
              </div>
            )}

            {currentStep === 2 && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="familyTraditions">Tradições familiares ou nomes significativos na família</Label>
                  <Textarea
                    id="familyTraditions"
                    placeholder="Ex: Nomes de avós, tradições de batismo, nomes que se repetem na família..."
                    value={formData.familyTraditions}
                    onChange={(e) => handleInputChange("familyTraditions", e.target.value)}
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="additionalPreferences">Outras preferências ou considerações</Label>
                  <Textarea
                    id="additionalPreferences"
                    placeholder="Ex: Nomes fáceis de pronunciar, que funcionem bem em outros idiomas, que tenham apelidos carinhosos..."
                    value={formData.additionalPreferences}
                    onChange={(e) => handleInputChange("additionalPreferences", e.target.value)}
                    rows={3}
                  />
                </div>

                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-blue-900 mb-2">Pronto para gerar sugestões!</h3>
                  <p className="text-blue-700 text-sm">
                    Com base em todas as suas respostas, vamos criar uma lista personalizada de nomes que combinam com suas preferências e valores familiares.
                  </p>
                </div>
              </div>
            )}

            {currentStep === 3 && (
              <div className="space-y-6">
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-4">
                    <Sparkles className="h-6 w-6 text-yellow-500" />
                    <h3 className="text-2xl font-semibold">Sugestões de Nomes</h3>
                    <Sparkles className="h-6 w-6 text-yellow-500" />
                  </div>
                  <p className="text-muted-foreground">
                    Aqui estão algumas sugestões personalizadas com base em suas preferências
                  </p>
                </div>

                {isLoading ? (
                  <div className="flex flex-col items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-pink-500 mb-4" />
                    <p className="text-muted-foreground">Gerando sugestões personalizadas...</p>
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {suggestions.map((suggestion, index) => (
                      <Card key={index} className="border-l-4 border-l-pink-500">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="text-xl font-semibold text-pink-700 mb-2">
                                {suggestion.name}
                              </h4>
                              <p className="text-sm text-muted-foreground mb-1">
                                <strong>Significado:</strong> {suggestion.meaning}
                              </p>
                              <p className="text-sm text-muted-foreground mb-1">
                                <strong>Origem:</strong> {suggestion.origin}
                              </p>
                              <p className="text-sm text-gray-700 mt-2">
                                {suggestion.reason}
                              </p>
                            </div>
                            <Heart className="h-5 w-5 text-pink-400 flex-shrink-0 ml-4" />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}

                <div className="flex gap-4">
                  <Button onClick={resetForm} variant="outline" className="flex-1">
                    Começar Novamente
                  </Button>
                  <Button onClick={() => generateNames()} className="flex-1">
                    Gerar Mais Sugestões
                  </Button>
                </div>
              </div>
            )}

            {currentStep < 3 && (
              <div className="flex justify-between mt-8">
                <Button
                  onClick={prevStep}
                  variant="outline"
                  disabled={currentStep === 0}
                >
                  Anterior
                </Button>
                <Button
                  onClick={nextStep}
                  disabled={!isStepComplete(currentStep)}
                >
                  {currentStep === 2 ? "Gerar Sugestões" : "Próximo"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="text-center text-sm text-muted-foreground">
          <p>© 2024 Nome Perfeito. Criado com ❤️ para ajudar futuros pais.</p>
        </div>
      </div>
    </div>
  )
}