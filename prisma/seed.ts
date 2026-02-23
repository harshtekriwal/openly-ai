import { PrismaClient } from '@prisma/client'
import { seedCharacters } from '../src/lib/characters'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  for (const char of seedCharacters) {
    const existing = await prisma.character.findFirst({
      where: { name: char.name, isSeeded: true },
    })

    if (existing) {
      console.log(`  Skipping ${char.name} (already exists)`)
      continue
    }

    await prisma.character.create({
      data: {
        name: char.name,
        age: char.age,
        gender: char.gender,
        bio: char.bio,
        photoUrl: char.photoUrl,
        systemPrompt: char.systemPrompt,
        likes: char.likes,
        dislikes: char.dislikes,
        attractedTo: char.attractedTo,
        turnedOffBy: char.turnedOffBy,
        speechPattern: char.speechPattern,
        exampleDialogue: char.exampleDialogue,
        personality: char.personality,
        visibility: 'published',
        isSeeded: true,
      },
    })
    console.log(`  Created ${char.name}`)
  }

  console.log('Seeding complete!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
