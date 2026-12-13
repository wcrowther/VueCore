import PromptControl from '@/components/controls/PromptControl.vue'

let instance = null
let container = null
let promptProps = null

export function usePromptControl()
{
	if (!instance)
	{
		container = document.createElement('div')
		document.body.appendChild(container)

		const exposedRef = ref(null)
		promptProps = ref({})

		instance = createApp(
		{
			setup() { return () => h(PromptControl, { ...promptProps.value, ref: exposedRef }) },

		}).mount(container)

		instance.exposedRef = exposedRef
	}

	// onConfirm is only called with the entered text when the user confirms (not on cancel)
	const createPromptControl = async (props = {}, onConfirm) =>
	{
		promptProps.value = { ...props }
		await nextTick()

		const enteredText = await instance.exposedRef.value.promptPromise()

		if (enteredText !== null && onConfirm)
			await onConfirm(enteredText)

		return enteredText
	}

	return { createPromptControl }
}

/* Example:

	const { createPromptControl } = usePromptControl()

	const askForName = async () =>
	{
		const name = await createPromptControl(
		{
			message: 'What is your name?',
			labelName: 'Name',
			textSuggestion: 'Alex'
		})

		if (name !== null)
			console.log(`Entered name: ${name}`)
		else
			console.log('Prompt canceled')
	}

	// In template:
	<PrimaryButton @click="askForName">Enter Name</PrimaryButton>

	// Inline callback function (called with the entered text only if confirmed):
	<PrimaryButton @click="createPromptControl({ message: 'What is your name?' }, (name) => console.log(`Hello ${name}`))">
		Enter Name With Callback
	</PrimaryButton>

*/