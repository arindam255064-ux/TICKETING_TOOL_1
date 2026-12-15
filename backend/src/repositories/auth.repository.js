import prisma from "../prisma/client.js";

class AuthRepository {
  async findUserByEmail(email) {
  return prisma.user.findUnique({
    where: {
      email: email.toLowerCase(),
    },
    include: {
      role: {
        include: {
          permissions: {
            include: {
              permission: true,
            },
          },
        },
      },
      team: true,
      department: true,
    },
  });
}

  async findUserById(id) {
  return prisma.user.findUnique({
    where: {
      id,
    },
    include: {
      role: {
        include: {
          permissions: {
            include: {
              permission: true,
            },
          },
        },
      },
      team: true,
      department: true,
    },
  });
}

  async updatePassword(userId, passwordHash) {
    return prisma.user.update({
      where: {
        id: userId,
      },
      data: {
        passwordHash,
      },
    });
  }

  async createSession(data) {
    return prisma.userSession.create({
      data,
    });
  }

  async deleteSession(token) {
    return prisma.userSession.deleteMany({
      where: {
        token,
      },
    });
  }

  async findValidSession(token) {
  return prisma.userSession.findFirst({
    where: {
      token,
      expiresAt: {
        gt: new Date(),
      },
      user: {
        status: "ACTIVE",
      },
    },
    select: {
      id: true,
      userId: true,
      expiresAt: true,
    },
  });
}

  async updateProfile(userId, data) {

  return prisma.user.update({

    where: {
      id: userId,
    },

    data: {
      name: data.name,
    },

    include: {
      role: {
        include: {
          permissions: {
            include: {
              permission: true,
            },
          },
        },
      },
      department: true,
      team: true,
    },

  });

}

  async updateMfaPendingSecret(userId, encryptedSecret) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        mfaPendingSecret: encryptedSecret,
      },
    });
  }

  async enableMfa(userId, encryptedSecret) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        mfaEnabled: true,
        mfaSecret: encryptedSecret,
        mfaPendingSecret: null,
        mfaVerifiedAt: new Date(),
      },
    });
  }

  async updateMfaLastUsedStep(userId, timeStep) {
  const result = await prisma.user.updateMany({
    where: {
      id: userId,
      OR: [
        { mfaLastUsedStep: null },
        { mfaLastUsedStep: { lt: BigInt(timeStep) } },
      ],
    },
    data: {
      mfaLastUsedStep: BigInt(timeStep),
    },
  });

  return result.count === 1;
}


async recordMfaFailure(userId) {
  const result = await prisma.$queryRaw`
    UPDATE "User"
    SET
      "mfaFailedAttempts" = "mfaFailedAttempts" + 1,
      "mfaLockedUntil" = CASE
        WHEN "mfaFailedAttempts" + 1 >= 5
        THEN CURRENT_TIMESTAMP + INTERVAL '15 minutes'
        ELSE "mfaLockedUntil"
      END
    WHERE id = ${userId}
    RETURNING "mfaFailedAttempts", "mfaLockedUntil"
  `;

  return result[0];
}

async resetMfaFailures(userId) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      mfaFailedAttempts: 0,
      mfaLockedUntil: null,
    },
  });
}


async updateMfaLockout(userId) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      mfaLockedUntil: new Date(Date.now() + 15 * 60 * 1000),
    },
  });
}


  async updateMfaSecret(userId, encryptedSecret) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        mfaSecret: encryptedSecret,
      },
    });
  }

async createRecoveryCodes(userId, codes) {
  return prisma.mfaRecoveryCode.createMany({
    data: codes.map((codeHash) => ({
      userId,
      codeHash,
    })),
  });
}

async findRecoveryCode(userId, codeHash) {
  return prisma.mfaRecoveryCode.findFirst({
    where: {
      userId,
      codeHash,
      usedAt: null,
    },
  });
}

async markRecoveryCodeUsed(id) {
  const result = await prisma.mfaRecoveryCode.updateMany({
    where: {
      id,
      usedAt: null,
    },
    data: {
      usedAt: new Date(),
    },
  });

  return result.count === 1;
}


async replaceRecoveryCodes(userId, codes) {
  return prisma.$transaction(async (tx) => {
    await tx.mfaRecoveryCode.deleteMany({
      where: { userId },
    });

    await tx.mfaRecoveryCode.createMany({
      data: codes.map((codeHash) => ({
        userId,
        codeHash,
      })),
    });
  });
}

async createMfaChallenge(data) {
  return prisma.mfaChallenge.create({
    data,
  });
}

async consumeMfaChallenge(jti, userId, purpose) {
  const result = await prisma.mfaChallenge.updateMany({
    where: {
      jti,
      userId,
      purpose,
      consumedAt: null,
      expiresAt: { gt: new Date() },
    },
    data: {
      consumedAt: new Date(),
    },
  });

  return result.count === 1;
}

async deleteExpiredMfaChallenges() {
  return prisma.mfaChallenge.deleteMany({
    where: {
      expiresAt: { lt: new Date() },
    },
  });
}




}



export default new AuthRepository();