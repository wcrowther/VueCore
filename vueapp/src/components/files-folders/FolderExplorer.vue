<script setup>

	const folderStore 											= useFolderStore()
	const {	rootParentPath, rootChildren, displaySelectedFolder } = storeToRefs(folderStore)
	const { load, addFolder } 									= folderStore
	const { createPromptControl } 								= usePromptControl()

	const promptAddRootFolder = () => createPromptControl
	(
		{ message: 'Enter a name to add new folder', labelName: 'Folder name', confirmText: 'Add' },
		(name) => addFolder(rootParentPath.value, name)
	)

	onMounted(load)

</script>

<template>

	<div class="p-4 pb-6">

		<div class="text-color-dark-gray mb-3 flex items-center">
			<div class="font-bold mr-1">Path:
				{{ displaySelectedFolder ? displaySelectedFolder : "none" }}
			</div>
		</div>

		<div class="flex items-center mb-2">
			<IconSymbol width="20px"
				class="text-color-mid-blue mr-2"
				icon="fa7-solid:folder" />
			<span>Root</span>
			<div class="text-sm ml-2.5 border border-gray-400 size-4
				rounded-full flex justify-center items-center cursor-pointer"
				title="Add folder"
				@click="promptAddRootFolder">
				<IconSymbol class="text-color-dark-gray" width="20px" icon="heroicons:plus-20-solid" />
			</div>
		</div>

		<div class="ml-6">

			<FolderNode v-for="(node, idx) in rootChildren"
				:key="(node.name ?? node.Name ?? 'node') + '-' + idx"
				:node="node" :parent-path="rootParentPath" />
		</div>

	</div>

</template>