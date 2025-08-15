import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import type { DJPersona } from '@/types/dj'
import { DEFAULT_DJ_PERSONAS, createCustomPersona } from '@/lib/dj-personas'

interface DJPersonaSelectorProps {
	selectedPersona: DJPersona | null
	onPersonaSelect: (persona: DJPersona) => void
	customPersonas?: DJPersona[]
	onCustomPersonaCreate?: (persona: DJPersona) => void
}

export function DJPersonaSelector({
	selectedPersona,
	onPersonaSelect,
	customPersonas = [],
	onCustomPersonaCreate,
}: DJPersonaSelectorProps) {
	const [showCustomForm, setShowCustomForm] = useState(false)
	const [customForm, setCustomForm] = useState({
		name: '',
		description: '',
		systemPrompt: '',
		energyLevel: 'medium' as 'low' | 'medium' | 'high',
		genres: '',
		personality: '',
	})

	const allPersonas = [...DEFAULT_DJ_PERSONAS, ...customPersonas]

	const handlePersonaSelect = (personaId: string) => {
		const persona = allPersonas.find((p) => p.id === personaId)
		if (persona) {
			onPersonaSelect(persona)
		}
	}

	const handleCustomPersonaSubmit = () => {
		if (!customForm.name || !customForm.systemPrompt) return

		const persona = createCustomPersona(
			customForm.name,
			customForm.description,
			customForm.systemPrompt,
			{
				energyLevel: customForm.energyLevel,
				genre: customForm.genres.split(',').map((g) => g.trim().toLowerCase()),
				personality: customForm.personality.split(',').map((p) => p.trim()),
			}
		)

		onCustomPersonaCreate?.(persona)
		onPersonaSelect(persona)
		setShowCustomForm(false)
		setCustomForm({
			name: '',
			description: '',
			systemPrompt: '',
			energyLevel: 'medium',
			genres: '',
			personality: '',
		})
	}

	const getEnergyColor = (level: string) => {
		switch (level) {
			case 'high':
				return 'text-red-500'
			case 'medium':
				return 'text-yellow-500'
			case 'low':
				return 'text-blue-500'
			default:
				return 'text-gray-500'
		}
	}

	return (
		<Card>
			<CardHeader>
				<CardTitle className='text-lg'>🤖 AI DJ Personas</CardTitle>
				<CardDescription>
					Choose your DJ personality or create a custom one
				</CardDescription>
			</CardHeader>
			<CardContent className='space-y-4'>
				<div>
					<Select
						value={selectedPersona?.id || ''}
						onValueChange={handlePersonaSelect}
					>
						<SelectTrigger>
							<SelectValue placeholder='Select a DJ persona...' />
						</SelectTrigger>
						<SelectContent>
							{allPersonas.map((persona) => (
								<SelectItem key={persona.id} value={persona.id}>
									<div className='flex items-center gap-2'>
										<span
											className={`text-xs ${getEnergyColor(
												persona.style.energyLevel
											)}`}
										>
											●
										</span>
										{persona.name}
									</div>
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>

				{selectedPersona && (
					<div className='p-3 bg-muted rounded-lg'>
						<h4 className='font-semibold'>{selectedPersona.name}</h4>
						<p className='text-sm text-muted-foreground mb-2'>
							{selectedPersona.description}
						</p>
						<div className='flex flex-wrap gap-1 mb-2'>
							<span
								className={`text-xs px-2 py-1 rounded ${getEnergyColor(
									selectedPersona.style.energyLevel
								)} bg-opacity-10`}
							>
								{selectedPersona.style.energyLevel} energy
							</span>
							{selectedPersona.style.genre.slice(0, 3).map((genre) => (
								<span
									key={genre}
									className='text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded'
								>
									{genre}
								</span>
							))}
						</div>
						<details className='text-xs'>
							<summary className='cursor-pointer text-muted-foreground'>
								View system prompt
							</summary>
							<p className='mt-1 p-2 bg-background rounded text-xs font-mono'>
								{selectedPersona.systemPrompt}
							</p>
						</details>
					</div>
				)}

				<div className='border-t pt-4'>
					{!showCustomForm ? (
						<Button
							onClick={() => setShowCustomForm(true)}
							variant='outline'
							className='w-full'
						>
							+ Create Custom Persona
						</Button>
					) : (
						<div className='space-y-3'>
							<Input
								placeholder='Persona name (e.g., DJ Cosmic)'
								value={customForm.name}
								onChange={(e) =>
									setCustomForm((prev) => ({ ...prev, name: e.target.value }))
								}
							/>
							<Input
								placeholder='Description'
								value={customForm.description}
								onChange={(e) =>
									setCustomForm((prev) => ({
										...prev,
										description: e.target.value,
									}))
								}
							/>
							<textarea
								className='w-full p-2 border rounded-md text-sm'
								placeholder='System prompt (how should this DJ behave?)'
								rows={4}
								value={customForm.systemPrompt}
								onChange={(e) =>
									setCustomForm((prev) => ({
										...prev,
										systemPrompt: e.target.value,
									}))
								}
							/>
							<Select
								value={customForm.energyLevel}
								onValueChange={(value: 'low' | 'medium' | 'high') =>
									setCustomForm((prev) => ({ ...prev, energyLevel: value }))
								}
							>
								<SelectTrigger>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value='low'>Low Energy</SelectItem>
									<SelectItem value='medium'>Medium Energy</SelectItem>
									<SelectItem value='high'>High Energy</SelectItem>
								</SelectContent>
							</Select>
							<Input
								placeholder='Genres (comma-separated, e.g., jazz, blues, soul)'
								value={customForm.genres}
								onChange={(e) =>
									setCustomForm((prev) => ({ ...prev, genres: e.target.value }))
								}
							/>
							<Input
								placeholder='Personality traits (comma-separated)'
								value={customForm.personality}
								onChange={(e) =>
									setCustomForm((prev) => ({
										...prev,
										personality: e.target.value,
									}))
								}
							/>
							<div className='flex gap-2'>
								<Button onClick={handleCustomPersonaSubmit} className='flex-1'>
									Create Persona
								</Button>
								<Button
									onClick={() => setShowCustomForm(false)}
									variant='outline'
								>
									Cancel
								</Button>
							</div>
						</div>
					)}
				</div>
			</CardContent>
		</Card>
	)
}
